"use client";

import { useEffect, useMemo, useState } from "react";
import QuestionList from "./QuestionList";
import AnswerSheetViewer from "./AnswerSheetViewer";
import SummaryReport from "./SummaryReport";
import { cleanNumber } from "@/lib/matching";

function questionLabel(q) {
  const num = cleanNumber(q.number);
  return `Q${num || q.number}${q.subpart ? `(${q.subpart})` : ""}`;
}

export default function MappingScreen({ results, unmatchedAnswers, answerPages }) {
  const [selection, setSelection] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [mobileTab, setMobileTab] = useState("questions");

  // resolves the current selection into the regions + label the viewer should draw
  const active = useMemo(() => {
    if (!selection) return null;
    if (selection.kind === "question") {
      const r = results.find((x) => x.question.id === selection.id);
      if (!r?.answer || r.answer.regions.length === 0) return null;
      return { regions: r.answer.regions, label: questionLabel(r.question) };
    }
    const a = unmatchedAnswers.find((x) => x.id === selection.id);
    if (!a || a.regions.length === 0) return null;
    return { regions: a.regions, label: a.labelNumber ? `Q${cleanNumber(a.labelNumber)}${a.labelSubpart ? `(${a.labelSubpart})` : ""}` : "?" };
  }, [selection, results, unmatchedAnswers]);

  const selectQuestion = (id) => {
    setSelection((prev) => (prev?.kind === "question" && prev.id === id ? null : { kind: "question", id }));
    const r = results.find((x) => x.question.id === id);
    if (r?.answer?.regions?.length) setCurrentPage(r.answer.regions[0].page);
    setMobileTab("sheet");
  };

  const selectUnmatched = (id) => {
    setSelection((prev) => (prev?.kind === "unmatched" && prev.id === id ? null : { kind: "unmatched", id }));
    const a = unmatchedAnswers.find((x) => x.id === id);
    if (a?.regions?.length) setCurrentPage(a.regions[0].page);
    setMobileTab("sheet");
  };

  // arrow-key navigation between questions — a cheap, discoverable power-user shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return; // never hijack a real text field
      e.preventDefault();
      const ids = results.map((r) => r.question.id);
      if (ids.length === 0) return;
      const currentIndex = selection?.kind === "question" ? ids.indexOf(selection.id) : -1;
      const nextIndex = e.key === "ArrowDown" ? Math.min(currentIndex + 1, ids.length - 1) : Math.max(currentIndex - 1, 0);
      const targetId = ids[currentIndex === -1 ? 0 : nextIndex];
      selectQuestion(targetId);
      const targetEl = document.querySelector(`[data-question-id="${targetId}"]`);
      targetEl?.scrollIntoView({ block: "nearest" });
      targetEl?.focus(); // keeps real DOM focus in sync with the visual selection, not just the highlight
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-registers each render intentionally; selectQuestion/selection change every render
  }, [results, selection]);

  const allAnswers = useMemo(() => {
    const list = [];
    for (const r of results) {
      if (r?.answer?.regions) {
        for (const reg of r.answer.regions) {
          list.push({
            ...reg,
            answerId: r.answer.id,
            questionId: r.question.id,
            label: questionLabel(r.question),
            isActive: selection?.kind === "question" && selection.id === r.question.id,
          });
        }
      }
    }
    for (const a of unmatchedAnswers) {
      if (a?.regions) {
        for (const reg of a.regions) {
          list.push({
            ...reg,
            answerId: a.id,
            questionId: null,
            label: a.labelNumber ? `Q${cleanNumber(a.labelNumber)}` : "?",
            isActive: selection?.kind === "unmatched" && selection.id === a.id,
          });
        }
      }
    }
    return list;
  }, [results, unmatchedAnswers, selection]);

  const handleSelectAnswerFromCanvas = (answerId, questionId) => {
    if (questionId) {
      selectQuestion(questionId);
      const el = document.querySelector(`[data-question-id="${questionId}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (answerId) {
      selectUnmatched(answerId);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* mobile tab switcher */}
      <div className="flex px-0.5 pb-2.5 lg:hidden">
        <div className="flex w-full rounded-full bg-white p-1 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-zinc-200/80">
          <button
            type="button"
            onClick={() => setMobileTab("questions")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition-all ${
              mobileTab === "questions"
                ? "bg-gradient-to-b from-[#2A2A2A] to-[#141414] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Questions
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("sheet")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition-all ${
              mobileTab === "sheet"
                ? "bg-gradient-to-b from-[#2A2A2A] to-[#141414] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Answer Sheet
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden sm:gap-4 lg:grid-cols-2 w-full h-full">
        <div className={`h-full min-h-0 w-full overflow-hidden rounded-[24px] border border-zinc-200/90 bg-[#f2f2f2] shadow-[var(--shadow-card)] ${mobileTab === "questions" ? "flex flex-col" : "hidden lg:flex lg:flex-col"}`}>
          <QuestionList results={results} unmatchedAnswers={unmatchedAnswers} selection={selection} onSelectQuestion={selectQuestion} onSelectUnmatched={selectUnmatched} onPrint={() => window.print()} />
        </div>
        <div className={`h-full min-h-0 w-full overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)] ${mobileTab === "sheet" ? "flex flex-col" : "hidden lg:flex lg:flex-col"}`}>
          <AnswerSheetViewer
            pageImages={answerPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            active={active}
            allAnswers={allAnswers}
            onSelectAnswer={handleSelectAnswerFromCanvas}
          />
        </div>
      </div>

      <SummaryReport results={results} unmatchedAnswers={unmatchedAnswers} />
    </div>
  );
}
