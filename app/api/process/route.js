import { NextResponse } from "next/server";
import { extractQuestions, extractAnswerBlocks, mergeAnswerBlocks, mapAndGrade } from "@/lib/gemini";
import { matchByLabel } from "@/lib/matching";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { questionPages, answerPages } = body || {};
  if (!Array.isArray(questionPages) || questionPages.length === 0) {
    return NextResponse.json({ error: "questionPages is required." }, { status: 400 });
  }
  if (!Array.isArray(answerPages) || answerPages.length === 0) {
    return NextResponse.json({ error: "answerPages is required." }, { status: 400 });
  }

  try {
    // Run question and answer block extraction concurrently
    const [questions, rawAnswerBlocks] = await Promise.all([
      extractQuestions(questionPages),
      extractAnswerBlocks(answerPages),
    ]);
    const answers = mergeAnswerBlocks(rawAnswerBlocks);

    // Pair answers by label first before model matching fallback
    const knownPairs = matchByLabel(questions, answers);
    const mappings = questions.length > 0 ? await mapAndGrade(questions, answers, knownPairs) : [];

    const mappingByIndex = new Map(mappings.map((m) => [m.questionIndex, m]));
    const claimedAnswerIds = new Set();
    const results = questions.map((q, i) => {
      const m = mappingByIndex.get(i);
      // Deterministic label match takes precedence over model inference
      const answerId = knownPairs.get(q.id) ?? (m?.answerId && !claimedAnswerIds.has(m.answerId) ? m.answerId : null);
      if (answerId) claimedAnswerIds.add(answerId);
      const answer = answerId ? answers.find((a) => a.id === answerId) || null : null;
      return {
        question: q,
        answer,
        score: typeof m?.score === "number" ? m.score : 0,
        maxMarks: typeof m?.maxMarks === "number" ? m.maxMarks : q.maxMarks ?? 5,
        correctness: m?.correctness || (answer ? "incorrect" : "unanswered"),
        feedback: m?.feedback || "Not attempted.",
        keyStrengths: Array.isArray(m?.keyStrengths) ? m.keyStrengths : [],
        missingPoints: Array.isArray(m?.missingPoints) ? m.missingPoints : [],
        needsReview: Boolean(m?.needsReview),
        reviewReason: m?.needsReview ? m?.reviewReason || null : null,
      };
    });

    const unmatchedAnswers = answers.filter((a) => !claimedAnswerIds.has(a.id));

    return NextResponse.json({
      results,
      unmatchedAnswers,
      pageCounts: { questionPages: questionPages.length, answerPages: answerPages.length },
    });
  } catch (err) {
    console.error("[/api/process]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Extraction failed." }, { status: 500 });
  }
}
