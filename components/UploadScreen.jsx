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

// one dropzone slot; the dashed outer shape stays constant, only its inner content swaps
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
      className={`flex min-h-32 w-full cursor-pointer flex-col items-center justify-center rounded-[20px] border-2 border-dashed p-4 text-center transition-all sm:min-h-44 md:min-h-48 sm:p-5 ${dragOver ? "border-brand-accent bg-brand-accent-soft shadow-[var(--shadow-elevated)]" : "border-zinc-200 bg-white hover:border-brand-accent/50"}`}
    >
      {hasFile ? (
        <div className="relative flex w-full max-w-[280px] items-center gap-3 rounded-2xl bg-zinc-100/90 p-3 text-left shadow-sm cursor-default sm:max-w-xs" onClick={(e) => e.stopPropagation()}>
          <PdfBadgeIcon className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-brand-black sm:text-sm">{name}</p>
            <p className="text-[11px] text-zinc-500 sm:text-xs">
              {formatSize(totalSize)} <span className="mx-0.5">•</span> {pageCount ?? "…"} {pageCount === 1 ? "Page" : "Pages"}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove file"
            className="absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-zinc-700 text-white shadow-md hover:bg-brand-black"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full cursor-pointer flex-col items-center gap-2.5 sm:gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100/90 text-zinc-700 sm:h-12 sm:w-12">
            <UploadIcon className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <span className="text-base font-semibold leading-[22px] tracking-[-0.06em] text-brand-black sm:text-[20px]">
            Upload <span className="text-brand-accent">{accentLabel}</span>
          </span>
          <span className="text-xs font-normal text-zinc-400">Max {MAX_SIZE_MB}MB</span>
          {error && <span className="text-xs font-medium text-red-500">{error}</span>}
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
      setPages(files.length); // unreadable page count still shouldn't block upload
    }
  }, []);

  const bothReady = questionFiles.length > 0 && answerFiles.length > 0;

  return (
    <div className="flex flex-1 flex-col justify-center items-center overflow-y-auto px-4 py-4 sm:py-6 lg:py-8 [scrollbar-width:none]">
      <div className="my-auto flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="text-2xl font-bold tracking-tight text-brand-black sm:text-3xl md:text-4xl md:whitespace-nowrap">
          <span className="sm:hidden">
            Upload Question Paper
            <br />
            &amp; Answer Sheets
          </span>
          <span className="hidden sm:inline">
            Upload <span className="rounded-badge bg-brand-accent-soft px-2 py-0.5 text-brand-accent underline decoration-2 underline-offset-4">Question Paper &amp; Answer Sheets</span>
          </span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500 sm:mt-2 sm:text-base">Upload both files to get started</p>

        <Image src="/avatar.png" alt="AI Teacher Avatar" width={400} height={400} className="mx-auto mt-4 h-20 w-20 object-contain mix-blend-multiply sm:mt-6 sm:h-28 sm:w-28 md:h-32 md:w-32" priority unoptimized />

        {/* Translucent glass container wrapping ONLY the 2 dropzones per Figma */}
        <div className="mt-5 w-full rounded-[28px] border border-white/80 bg-white/70 p-4 shadow-[0_4px_24px_rgba(0,0,0,0.03)] backdrop-blur-md sm:mt-7 sm:p-5">
          <div className="grid w-full gap-3 sm:gap-6 sm:grid-cols-2">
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

        {/* Start Mapping Button OUTSIDE below outer glass container */}
        <button
          type="button"
          disabled={!bothReady}
          onClick={() => onStartMapping({ questionFiles, answerFiles })}
          className="mx-auto mt-5 flex items-center gap-2 rounded-pill bg-brand-black px-7 py-3 text-sm font-semibold text-white shadow-[var(--shadow-dark)] transition-all hover:enabled:bg-brand-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none sm:mt-6 sm:py-3.5"
        >
          Start Mapping
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <p className="mt-2 text-xs text-zinc-400 sm:mt-3">Once both files are uploaded, you&apos;ll be able to map answers with questions</p>
      </div>
    </div>
  );
}
