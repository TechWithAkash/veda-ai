"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { countPages } from "@/lib/pdf";
import { UploadIcon, PdfBadgeIcon, XIcon, ArrowRightIcon } from "./icons";

const MAX_SIZE_MB = 10;
const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp";

function formatSize(bytes) {
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)}MB` : `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

// one dropzone slot, shared by both the question-paper and answer-sheet inputs
function Dropzone({ accentLabel, files, pageCount, error, onFiles, onRemove }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const hasFile = files.length > 0;
  const totalSize = hasFile ? files.reduce((sum, f) => sum + f.size, 0) : 0;
  const name = hasFile ? (files.length === 1 ? files[0].name : `${files.length} files selected`) : null;

  return (
    <div
      onClick={() => !hasFile && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); onFiles(e.dataTransfer.files); }}
      className={`flex h-[120px] w-full cursor-pointer flex-col items-center justify-center rounded-[20px] border-2 border-dashed p-3 text-center transition-all sm:h-auto sm:min-h-[160px] md:min-h-[175px] sm:p-5 ${
        dragOver
          ? "border-[#FF5623] bg-orange-50/50 shadow-sm"
          : "border-[#D0D5DD] bg-white hover:border-zinc-400"
      }`}
    >
      {hasFile ? (
        <div className="relative flex w-full max-w-[280px] items-center gap-2.5 rounded-2xl bg-[#F4F3F3] p-2.5 text-left shadow-2xs cursor-default sm:p-3 sm:max-w-xs" onClick={(e) => e.stopPropagation()}>
          <PdfBadgeIcon className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-brand-black sm:text-sm">{name}</p>
            <p className="text-[10px] text-zinc-500 sm:text-xs">
              {formatSize(totalSize)} <span className="mx-0.5">•</span> {pageCount ?? "…"} {pageCount === 1 ? "Page" : "Pages"}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove file"
            className="absolute -right-2 -top-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-zinc-700 text-white shadow-md hover:bg-brand-black transition-colors sm:h-6 sm:w-6"
          >
            <XIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full cursor-pointer flex-col items-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F4F7] text-zinc-700 mb-2 shadow-2xs sm:h-10 sm:w-10 sm:rounded-2xl">
            <UploadIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-brand-black sm:text-base md:text-[17px] leading-tight">
            Upload <span className="text-[#FF5623]">{accentLabel}</span>
          </span>
          <span className="mt-1 text-xs font-normal text-zinc-400">Max {MAX_SIZE_MB}MB</span>
          {error && <span className="mt-1 text-xs font-medium text-red-500">{error}</span>}
        </button>
      )}
      <input ref={inputRef} type="file" accept={ACCEPT} multiple className="hidden" onChange={(e) => onFiles(e.target.files)} aria-label={`Upload ${accentLabel}`} />
    </div>
  );
}

export default function UploadScreen({ onStartMapping }) {
  const [questionFiles, setQuestionFiles] = useState([]);
  const [answerFiles, setAnswerFiles] = useState([]);
  const [questionPages, setQuestionPages] = useState(null);
  const [answerPages, setAnswerPages] = useState(null);
  const [errors, setErrors] = useState({});

  // shared by both slots: validate size, store the files, then count pages async
  const acceptFiles = useCallback(async (fileList, setFiles, setPages, key) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const tooBig = files.find((f) => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (tooBig) {
      setErrors((e) => ({ ...e, [key]: `${tooBig.name} exceeds ${MAX_SIZE_MB}MB` }));
      return;
    }
    setErrors((e) => ({ ...e, [key]: null }));
    setFiles(files);
    setPages(null);
    try {
      const counts = await Promise.all(files.map(countPages));
      setPages(counts.reduce((a, b) => a + b, 0));
    } catch {
      setPages(files.length);
    }
  }, []);

  const bothReady = questionFiles.length > 0 && answerFiles.length > 0;

  return (
    <div className="flex flex-1 flex-col justify-center items-center overflow-y-auto px-4 py-4 sm:py-6 lg:py-8 [scrollbar-width:none]">
      <div className="my-auto flex w-full max-w-3xl flex-col items-center text-center">
        <h1 className="text-2xl font-bold tracking-tight text-brand-black sm:text-3xl md:text-4xl md:whitespace-nowrap">
          <span className="sm:hidden">
            Upload Question Paper
            <br />
            &amp; Answer Sheets
          </span>
          <span className="hidden sm:inline">
            Upload <span className="rounded-xl bg-[#FFF4ED] px-3 py-1 text-[#FF5623] font-bold">Question Paper &amp; Answer Sheets</span>
          </span>
        </h1>
        <p className="mt-1.5 text-xs text-zinc-500 sm:text-base">Upload both files to get started</p>

        <div className="mt-4 flex items-center justify-center sm:mt-5">
          <Image
            src="/avatar.png"
            alt="AI Teacher Avatar"
            width={400}
            height={400}
            className="h-28 w-28 object-contain sm:h-32 sm:w-32 md:h-36 md:w-36"
            priority
            unoptimized
          />
        </div>

        {/* translucent glass container wrapping the two dropzone cards */}
        <div className="mt-4 w-full max-w-[360px] rounded-[24px] border border-white/90 bg-white/75 p-3 shadow-[0_8px_32px_rgba(0,0,0,0.03)] backdrop-blur-xl sm:mt-5 sm:max-w-3xl sm:rounded-[28px] sm:p-3.5 md:p-4">
          <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4 w-full">
            <Dropzone
              accentLabel="Question Paper"
              files={questionFiles}
              pageCount={questionPages}
              error={errors.question}
              onFiles={(files) => acceptFiles(files, setQuestionFiles, setQuestionPages, "question")}
              onRemove={() => { setQuestionFiles([]); setQuestionPages(null); }}
            />
            <Dropzone
              accentLabel="Answer Sheet"
              files={answerFiles}
              pageCount={answerPages}
              error={errors.answer}
              onFiles={(files) => acceptFiles(files, setAnswerFiles, setAnswerPages, "answer")}
              onRemove={() => { setAnswerFiles([]); setAnswerPages(null); }}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={!bothReady}
          onClick={() => onStartMapping({ questionFiles, answerFiles })}
          className={`mx-auto mt-6 flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold transition-all duration-150 sm:mt-7 sm:py-4 ${bothReady
              ? "bg-[#1F1F1F] text-white shadow-[0_8px_20px_rgba(0,0,0,0.25)] hover:bg-black cursor-pointer"
              : "bg-[#98A2B3]/50 text-white/90 cursor-not-allowed"
            }`}
        >
          Start Mapping
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <p className="mt-2.5 text-xs text-zinc-400 sm:mt-3">Once both files are uploaded, you&apos;ll be able to map answers with questions</p>
      </div>
    </div>
  );
}
