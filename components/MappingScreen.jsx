"use client";

import { useEffect, useMemo, useState } from "react";
import QuestionList from "./QuestionList";
import AnswerSheetViewer from "./AnswerSheetViewer";
import SummaryReport from "./SummaryReport";

function questionLabel(q) {
  return `Q${q.number}${q.subpart ? `(${q.subpart})` : ""}`;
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
    return { regions: a.regions, label: a.labelNumber ? `Q${a.labelNumber}${a.labelSubpart ? `(${a.labelSubpart})` : ""}` : "?" };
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

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex border-b border-zinc-200 bg-white px-4 py-2 lg:hidden">
        <div className="flex w-full rounded-full bg-zinc-100 p-1 text-sm font-medium">
          <button type="button" onClick={() => setMobileTab("questions")} className={`flex-1 rounded-full py-1.5 transition-colors ${mobileTab === "questions" ? "bg-brand-black text-white shadow-[var(--shadow-card)]" : "text-zinc-500"}`}>
            Questions
          </button>
          <button type="button" onClick={() => setMobileTab("sheet")} className={`flex-1 rounded-full py-1.5 transition-colors ${mobileTab === "sheet" ? "bg-brand-black text-white shadow-[var(--shadow-card)]" : "text-zinc-500"}`}>
            Answer Sheet
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-2 overflow-hidden sm:gap-4">
        <div className={`w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[var(--shadow-card)] lg:block lg:w-[420px] ${mobileTab === "questions" ? "block" : "hidden"}`}>
          <QuestionList results={results} unmatchedAnswers={unmatchedAnswers} selection={selection} onSelectQuestion={selectQuestion} onSelectUnmatched={selectUnmatched} onPrint={() => window.print()} />
        </div>
        <div className={`w-full flex-1 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[var(--shadow-card)] ${mobileTab === "sheet" ? "block" : "hidden"} lg:block`}>
          <AnswerSheetViewer pageImages={answerPages} currentPage={currentPage} onPageChange={setCurrentPage} active={active} />
        </div>
      </div>

      <SummaryReport results={results} unmatchedAnswers={unmatchedAnswers} />
    </div>
  );
}
