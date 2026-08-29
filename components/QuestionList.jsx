import { useState } from "react";
import ScoreBadge from "./ScoreBadge";
import { ChevronDownIcon, ReviewFlagIcon, PrinterIcon, ArrowUpDownIcon, ScanTextIcon, CheckCircleIcon, LightbulbIcon } from "./icons";
import { cleanNumber } from "@/lib/matching";

function questionNumberBadge(q) {
  return cleanNumber(q.number) || q.number;
}

export default function QuestionList({ results, unmatchedAnswers, selection, onSelectQuestion, onSelectUnmatched, onPrint }) {
  const [expandAll, setExpandAll] = useState(false);
  const [teacherScores, setTeacherScores] = useState({});

  const adjustScore = (id, delta, currentDefault, maxMarks) => {
    const current = teacherScores[id] ?? currentDefault;
    const next = Math.max(0, Math.min(maxMarks, +(current + delta).toFixed(1)));
    setTeacherScores((prev) => ({ ...prev, [id]: next }));
  };

  return (
    <div className="flex h-full flex-col bg-[#f2f2f2]">
      <div className="flex items-center justify-between border-b border-zinc-200/80 bg-[#f2f2f2] px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="min-w-0 flex-1">
          <h2 className="text-[14px] sm:text-base font-bold text-[#303030] truncate">Extracted Questions (from question paper)</h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setExpandAll((v) => !v)}
            className="flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#303030] hover:bg-zinc-50 cursor-pointer shadow-2xs transition-colors"
          >
            {expandAll ? "Collapse All" : "Expand All"}
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-[#303030] hover:bg-zinc-50 cursor-pointer shadow-2xs transition-colors"
            aria-label="Print or save grading summary as PDF"
          >
            <PrinterIcon className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span>Summary</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 [scrollbar-width:thin]">
        <ul className="flex flex-col gap-2.5 sm:gap-3">
          {results.map((r) => {
            const id = r.question.id;
            const isSelected = selection?.kind === "question" && selection.id === id;
            const isOpen = isSelected || expandAll;
            const currentScore = teacherScores[id] ?? r.score;
            const isAdjusted = teacherScores[id] !== undefined && teacherScores[id] !== r.score;

            return (
              <li key={id}>
                <div
                  role="button"
                  tabIndex={0}
                  data-question-id={id}
                  onClick={() => onSelectQuestion(id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSelectQuestion(id); }}
                  className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isOpen
                      ? "border-2 border-[#FF5623] bg-white shadow-[0_4px_16px_rgba(255,86,35,0.08)]"
                      : "border border-zinc-200/80 bg-white hover:border-zinc-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 flex h-7 w-7 min-w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isOpen ? "bg-[#FF5623] text-white" : "bg-[#3F3F46] text-white"
                    }`}>
                      {questionNumberBadge(r.question)}
                    </span>
                    <div className="flex-1 text-[14px] sm:text-[15px] leading-snug text-[#303030] font-medium pt-0.5">
                      {r.question.subpart && (
                        <span className="font-bold text-[#303030] mr-1.5">{r.question.subpart}.</span>
                      )}
                      <span>{r.question.text}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      {isAdjusted && (
                        <span className="rounded-badge bg-brand-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-brand-accent">Edited</span>
                      )}
                      {r.needsReview && (
                        <span title={r.reviewReason || "Review suggested"} className="flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-amber-700">
                          <ReviewFlagIcon className="h-3 w-3" />
                        </span>
                      )}
                      <ScoreBadge score={currentScore} maxMarks={r.maxMarks} correctness={r.correctness} />
                      <ChevronDownIcon className={`h-4 w-4 text-zinc-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-3 rounded-2xl bg-[#F4F4F6] p-4 text-xs">
                      {r.answer?.text && (
                        <div className="mb-3 rounded-xl border border-zinc-200/80 bg-white p-3 text-[11px]">
                          <p className="font-semibold text-zinc-400 uppercase text-[10px] tracking-wider mb-1 flex items-center gap-1">
                            <ScanTextIcon className="h-3.5 w-3.5 text-zinc-400" />
                            Extracted Handwriting OCR
                          </p>
                          <p className="text-[#303030] font-sans leading-relaxed">&ldquo;{r.answer.text}&rdquo;</p>
                        </div>
                      )}

                      <p className="mb-1 font-bold text-[#303030] text-[13px]">AI Feedback</p>
                      <p className="text-zinc-600 leading-relaxed text-[12px]">{r.feedback}</p>

                      {r.keyStrengths && r.keyStrengths.length > 0 && (
                        <div className="mt-2.5 rounded-md bg-emerald-50/70 p-2 border border-emerald-200/50">
                          <p className="font-semibold text-emerald-800 text-[11px] mb-1 flex items-center gap-1">
                            <CheckCircleIcon className="h-3.5 w-3.5 text-emerald-600" />
                            Key Concepts Identified
                          </p>
                          <ul className="list-disc list-inside text-emerald-900 space-y-0.5 pl-0.5">
                            {r.keyStrengths.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {r.missingPoints && r.missingPoints.length > 0 && (
                        <div className="mt-2 rounded-md bg-amber-50/70 p-2 border border-amber-200/50">
                          <p className="font-semibold text-amber-800 text-[11px] mb-1 flex items-center gap-1">
                            <LightbulbIcon className="h-3.5 w-3.5 text-amber-600" />
                            Key Detail / Missing Concept
                          </p>
                          <ul className="list-disc list-inside text-amber-900 space-y-0.5 pl-0.5">
                            {r.missingPoints.map((m, idx) => (
                              <li key={idx}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {r.needsReview && (
                        <p className="mt-2 flex items-start gap-1.5 rounded-control bg-amber-50 p-2 text-[11px] font-medium text-amber-700">
                          <ReviewFlagIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          Review suggested{r.reviewReason ? ` — ${r.reviewReason}` : ""}
                        </p>
                      )}

                      {r.answer && r.answer.regions.length > 1 && <p className="mt-2 text-[11px] font-medium text-brand-accent">Answer spans {r.answer.regions.length} pages</p>}
                      {r.answer && r.answer.labelNumber == null && <p className="mt-2 text-[11px] text-zinc-400">Matched by content — the student did not label this answer.</p>}
                      {r.answer && r.answer.regions.length === 0 && <p className="mt-2 text-[11px] text-zinc-400">Location on the sheet could not be confidently detected.</p>}

                      <div className="mt-3 flex items-center justify-between border-t border-zinc-200/80 pt-2 text-[11px]" onClick={(e) => e.stopPropagation()}>
                        <span className="font-semibold text-zinc-500">Teacher Override</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustScore(id, -0.5, r.score, r.maxMarks)}
                            className="rounded border border-zinc-300 bg-white px-2 py-0.5 font-bold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                          >
                            -0.5
                          </button>
                          <span className="font-bold text-zinc-800 px-1">{currentScore} / {r.maxMarks}</span>
                          <button
                            type="button"
                            onClick={() => adjustScore(id, 0.5, r.score, r.maxMarks)}
                            className="rounded border border-zinc-300 bg-white px-2 py-0.5 font-bold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                          >
                            +0.5
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {unmatchedAnswers.length > 0 && (
          <div className="mt-5">
            <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Answers not matched to any question</p>
            <ul className="flex flex-col gap-2">
              {unmatchedAnswers.map((a) => {
                const isSelected = selection?.kind === "unmatched" && selection.id === a.id;
                return (
                  <li key={a.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectUnmatched(a.id)}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSelectUnmatched(a.id); }}
                      className={`w-full rounded-card border px-3 py-3 text-left transition-all cursor-pointer ${isSelected ? "border-red-300 bg-red-50/60 shadow-[var(--shadow-card)] ring-2 ring-red-300/30" : "border-dashed border-zinc-200 bg-white hover:bg-zinc-50"}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 px-1.5 text-xs font-semibold text-zinc-500">
                          {a.labelNumber ? `${a.labelNumber}${a.labelSubpart ? ` ${a.labelSubpart}.` : ""}` : "?"}
                        </span>
                        <p className="flex-1 text-sm leading-snug text-zinc-600">{a.text}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
