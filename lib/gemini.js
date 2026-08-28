// Gemini API integration for question/answer extraction and evaluation
import { sanitizeBox, cleanNumber } from "./matching.js";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

// Validates GEMINI_API_KEY environment variable
function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set. Add it to .env.local (see README).");
  return key;
}

// Converts base64 Data URL to Gemini inlineData payload
function dataUrlToInlineData(dataUrl) {
  const match = /^data:(.+);base64,(.+)$/.exec(dataUrl);
  if (!match) throw new Error("Expected a base64 data URL for an image part.");
  return { mimeType: match[1], data: match[2] };
}

// Helper executing Gemini API calls with strict JSON schema response
async function callGemini({ prompt, images = [], schema, model = DEFAULT_MODEL, temperature = 0.2 }) {
  const parts = [{ text: prompt }, ...images.map((img) => ({ inlineData: dataUrlToInlineData(img.dataUrl) }))];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey()}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: { temperature, responseMimeType: "application/json", responseSchema: schema },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 500)}`);
  }

  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) {
    const reason = json?.candidates?.[0]?.finishReason || json?.promptFeedback?.blockReason;
    throw new Error(`Gemini returned no content${reason ? ` (${reason})` : ""}.`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Gemini did not return valid JSON.");
  }
}

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          number: { type: "string" },
          subpart: { type: "string", nullable: true },
          text: { type: "string" },
          maxMarks: { type: "number", nullable: true },
        },
        required: ["number", "text"],
      },
    },
  },
  required: ["questions"],
};

const ANSWER_SCHEMA = {
  type: "object",
  properties: {
    answers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          labelNumber: { type: "string", nullable: true },
          labelSubpart: { type: "string", nullable: true },
          text: { type: "string" },
          page: { type: "integer" },
          box: { type: "array", items: { type: "integer" } },
          continuesFromPrevious: { type: "boolean" },
        },
        required: ["text", "page", "box", "continuesFromPrevious"],
      },
    },
  },
  required: ["answers"],
};

const MAPPING_SCHEMA = {
  type: "object",
  properties: {
    mappings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          questionIndex: { type: "integer" },
          answerId: { type: "string", nullable: true },
          score: { type: "number" },
          maxMarks: { type: "number" },
          correctness: { type: "string" },
          feedback: { type: "string" },
          keyStrengths: { type: "array", items: { type: "string" } },
          missingPoints: { type: "array", items: { type: "string" } },
          needsReview: { type: "boolean" },
          reviewReason: { type: "string", nullable: true },
        },
        required: ["questionIndex", "score", "maxMarks", "correctness", "feedback", "needsReview"],
      },
    },
  },
  required: ["mappings"],
};

// step 1: read the question paper images and return an ordered, validated question list
export async function extractQuestions(pageImages) {
  const prompt = `You are reading scanned pages of a school exam QUESTION PAPER, provided as images in printed page order (page 0 is first).

Extract every question in the exact order they are printed.

Rules:
- Treat labelled sub-parts as SEPARATE entries that share the same main "number" but have a distinct "subpart" (e.g. printed "11 (a)" -> number "11", subpart "a"; printed "11 (b)" -> number "11", subpart "b"). Use subpart: null when a question has no sub-parts.
- Preserve the original numbering exactly as printed (do not renumber).
- Copy the full question text (include enough context to be understood standalone).
- If marks are explicitly printed for a question (e.g. "[5]", "(2 marks)"), set maxMarks to that number. Otherwise set maxMarks to null.
- Ignore headers, instructions, and page furniture that are not actual questions.
- Return ONLY the structured JSON described by the schema.`;

  const result = await callGemini({ prompt, images: pageImages, schema: QUESTION_SCHEMA });
  return (result.questions || [])
    .filter((q) => q && q.number && q.text) // drop anything the model returned without the required fields
    .map((q, i) => ({
      id: `q${i}`,
      number: cleanNumber(q.number) || String(q.number).trim(),
      subpart: q.subpart ? String(q.subpart).trim() : null,
      text: String(q.text).trim(),
      maxMarks: typeof q.maxMarks === "number" ? q.maxMarks : null,
    }));
}

// step 2: read the answer sheet images and return raw per-block transcriptions + boxes
export async function extractAnswerBlocks(pageImages) {
  const prompt = `You are reading scanned pages of a STUDENT'S HANDWRITTEN ANSWER SHEET, provided as images in physical page order. Each image corresponds to page index 0..${
    pageImages.length - 1
  } in that order.

Some students re-copy or restate the printed question at the top of their answer before writing their response (e.g. writing out "Q1. What is..." again in their own handwriting). That restated question is NOT part of the answer — treat the answer as starting only where the student's own response begins (e.g. after a restated question line, or after a label like "Answer:").

For every distinct answer block the student has written, extract:
- "labelNumber": the question number the student wrote next to the answer if legible (e.g. "2", "11"), otherwise null. Do not guess a number the student did not write.
- "labelSubpart": the sub-part letter if the student wrote one (e.g. "a"), otherwise null.
- "text": your best-effort transcription of the student's actual answer only. Exclude any restated/copied question text. Transcribe only what is actually written; never invent content.
- "page": the 0-indexed page this block appears on (the image index it belongs to).
- "box": a TIGHT bounding box around only the answer content itself (excluding any restated question line above it), as [ymin, xmin, ymax, xmax] with integer values from 0 to 1000, normalized to that page image's width/height. A long, multi-part answer (e.g. one with labelled sections like "Formula", "Solution", "Final Answer") is still a single block with one box spanning all of it — do not split one answer into multiple blocks, and do not shrink the box below what the student actually wrote.
- "continuesFromPrevious": true only if this block is the continuation of the last answer block from the previous page (the student kept writing the same answer at the top of a new page with no new number). Otherwise false.

Rules:
- Preserve the student's original writing order, including if answers are out of numerical order.
- If a block has no legible number, still include it with labelNumber: null (do not drop it).
- Do not include blank pages.
- Return ONLY the structured JSON described by the schema.`;

  const result = await callGemini({ prompt, images: pageImages, schema: ANSWER_SCHEMA });
  return (result.answers || [])
    .filter((a) => a && a.text && a.text.trim()) // drop empty/blank extractions
    .map((a) => ({
      labelNumber: a.labelNumber ? (cleanNumber(a.labelNumber) || String(a.labelNumber).trim()) : null,
      labelSubpart: a.labelSubpart ? String(a.labelSubpart).trim() : null,
      text: String(a.text).trim(),
      page: Number.isInteger(a.page) ? a.page : 0,
      box: sanitizeBox(a.box), // null when the model returned a bad/degenerate box
      continuesFromPrevious: Boolean(a.continuesFromPrevious),
    }));
}

// stitches "continuesFromPrevious" blocks into one answer with multiple page regions
export function mergeAnswerBlocks(rawBlocks) {
  const sorted = [...rawBlocks].sort((a, b) => a.page - b.page);
  const merged = [];
  for (const block of sorted) {
    const prev = merged[merged.length - 1];
    if (block.continuesFromPrevious && !block.labelNumber && prev) {
      prev.text = `${prev.text}\n${block.text}`.trim();
      if (block.box) prev.regions.push({ page: block.page, box: block.box });
      continue;
    }
    merged.push({
      labelNumber: block.labelNumber,
      labelSubpart: block.labelSubpart,
      text: block.text,
      regions: block.box ? [{ page: block.page, box: block.box }] : [],
    });
  }
  return merged.map((a, i) => ({ id: `a${i}`, ...a }));
}

// step 3: grade every question, resolving any pairing the deterministic label pass missed
export async function mapAndGrade(questions, answers, knownPairs) {
  const knownLines = [];
  const unresolvedQuestions = [];
  for (const [i, q] of questions.entries()) {
    const answerId = knownPairs.get(q.id);
    if (answerId) {
      knownLines.push(`${i} -> ${answerId} (already paired by matching label, just grade it)`);
    } else {
      unresolvedQuestions.push(`${i}. Q${q.number}${q.subpart ? `(${q.subpart})` : ""} [maxMarks=${q.maxMarks ?? 5}]: ${q.text}`);
    }
  }
  const usedAnswerIds = new Set(knownPairs.values());
  const remainingAnswers = answers.filter((a) => !usedAnswerIds.has(a.id));
  const answerLines = answers.map((a) => `${a.id}. label=${a.labelNumber ?? "none"}${a.labelSubpart ? `(${a.labelSubpart})` : ""}: ${a.text}`);
  const remainingAnswerLines = remainingAnswers.map((a) => `${a.id}: ${a.text}`);

  const prompt = `You are grading a student's exam answer sheet against its question paper. No answer key is provided, so use your own subject-matter knowledge to judge correctness.

ALL QUESTIONS (index. Qnumber(subpart) [maxMarks]: text):
${questions.map((q, i) => `${i}. Q${q.number}${q.subpart ? `(${q.subpart})` : ""} [maxMarks=${q.maxMarks ?? 5}]: ${q.text}`).join("\n")}

ALL STUDENT ANSWER BLOCKS (id. label: text):
${answerLines.join("\n") || "(none)"}

ALREADY-PAIRED question index -> answer id (a written label matched exactly, keep this pairing, just grade it):
${knownLines.join("\n") || "(none)"}

QUESTIONS STILL NEEDING A MATCH:
${unresolvedQuestions.join("\n") || "(none)"}

ANSWER BLOCKS STILL AVAILABLE to match against the questions above (each may be used at most once):
${remainingAnswerLines.join("\n") || "(none)"}

For EVERY question, return one mapping entry with that question's index:
- For an already-paired question, keep answerId as given and just grade it.
- For a still-needing-a-match question, pick the single best-fitting available answer by content, or set answerId to null if none reasonably fits.
- If answerId is null, set score to 0, correctness to "unanswered", needsReview to false, and feedback to "Not attempted."
- Otherwise grade out of that question's maxMarks using your subject knowledge, set correctness to "correct" (near full marks), "partial" (incomplete/partially right), or "incorrect" (wrong), and write 1-2 specific, encouraging sentences referencing what the student actually wrote. Also provide "keyStrengths" (1-2 brief bullet strings of what was answered correctly) and "missingPoints" (1-2 brief bullet strings of missing concepts or errors, if any).

Set "needsReview" to true ONLY when this specific grading is meaningfully less certain than a typical one — for example: the handwriting was partially illegible so the transcription itself is uncertain, the question is open-ended/subjective enough that another qualified grader could reasonably give a noticeably different score, the answer is borderline between two correctness levels, or the match to this question was a content-based guess rather than a labelled match. When true, set "reviewReason" to a short (under 12 words) reason a teacher would find useful, e.g. "Handwriting partially illegible" or "Open-ended answer, multiple valid interpretations". Do NOT set needsReview to true merely because no answer key was provided — that applies equally to every question and is not a useful signal. Most confidently-correct or confidently-incorrect answers to factual questions should have needsReview: false.

Return ONLY the structured JSON described by the schema.`;

  const result = await callGemini({ prompt, schema: MAPPING_SCHEMA, temperature: 0.1 });
  return Array.isArray(result.mappings) ? result.mappings : [];
}
