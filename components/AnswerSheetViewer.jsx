"use client";

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon, ZoomOutIcon } from "./icons";

const VIEWPORT_PADDING = 48; // matches the p-6 on the scroll container below
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 3;

// one page image plus whichever highlight boxes land on it — pages render as a continuous stack
function Page({ page, index, zoom, activeRegions, activeLabel, allRegions = [], onSelectAnswer, pageRef }) {
  return (
    <div
      ref={pageRef}
      data-page-index={index}
      className="relative mx-auto bg-white shadow-[var(--shadow-elevated)] transition-transform duration-150"
      style={{ width: page.width * zoom, height: page.height * zoom }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- client-generated data URL, next/image doesn't apply */}
      <img
        src={page.dataUrl}
        alt={`Answer sheet page ${index + 1}`}
        className="block h-full w-full select-none"
        draggable={false}
      />

      {/* Inactive answer bounding box outlines (hoverable & clickable) */}
      {allRegions
        .filter((r) => r.page === index && !r.isActive)
        .map((r, i) => {
          const [ymin, xmin, ymax, xmax] = r.box;
          return (
            <div
              key={`inactive-${i}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectAnswer) onSelectAnswer(r.answerId, r.questionId);
              }}
              title={r.label ? `Click to view ${r.label}` : "Click to view answer"}
              className="absolute cursor-pointer rounded-lg border border-dashed border-emerald-400/40 bg-emerald-500/5 hover:border-emerald-500 hover:bg-emerald-500/10 transition-all"
              style={{
                left: `${(xmin / 1000) * 100}%`,
                top: `${(ymin / 1000) * 100}%`,
                width: `${((xmax - xmin) / 1000) * 100}%`,
                height: `${((ymax - ymin) / 1000) * 100}%`,
              }}
            />
          );
        })}

      {/* active highlighted answer bounding box */}
      {activeRegions.map((r, i) => {
        const [ymin, xmin, ymax, xmax] = r.box;
        const style = {
          left: `${(xmin / 1000) * 100}%`,
          top: `${(ymin / 1000) * 100}%`,
          width: `${((xmax - xmin) / 1000) * 100}%`,
          height: `${((ymax - ymin) / 1000) * 100}%`,
        };
        return (
          <div
            key={`active-${i}`}
            className="absolute rounded-lg border-2 border-[#12B76A] bg-[#12B76A]/15 shadow-sm transition-all animate-in fade-in duration-200"
            style={style}
          >
            <span className="absolute -top-6 -left-0.5 whitespace-nowrap rounded bg-[#12B76A] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              {activeLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AnswerSheetViewer({
  pageImages,
  currentPage,
  onPageChange,
  active,
  allAnswers = [],
  onSelectAnswer,
}) {
  const [zoom, setZoom] = useState(1);
  const viewportRef = useRef(null);
  const pageRefs = useRef([]);
  const userZoomedRef = useRef(false);
  const lastScrolledPageRef = useRef(0);

  useEffect(() => {
    userZoomedRef.current = false;
  }, [pageImages]);

  const fitToWidth = useCallback(() => {
    const container = viewportRef.current;
    const firstPage = pageImages[0];
    if (!container || !firstPage || userZoomedRef.current) return;
    const available = container.clientWidth - VIEWPORT_PADDING;
    if (available <= 0) return;
    setZoom(Math.min(1, Math.max(MIN_ZOOM, available / firstPage.width)));
  }, [pageImages]);

  useLayoutEffect(fitToWidth, [fitToWidth]);

  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => fitToWidth());
    observer.observe(container);
    return () => observer.disconnect();
  }, [fitToWidth]);

  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;
        const index = Number(mostVisible.target.dataset.pageIndex);
        lastScrolledPageRef.current = index;
        onPageChange(index);
      },
      { root: container, threshold: [0.25, 0.5, 0.75] }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [pageImages, onPageChange]);

  useEffect(() => {
    if (currentPage === lastScrolledPageRef.current) return;
    lastScrolledPageRef.current = currentPage;
    pageRefs.current[currentPage]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentPage]);

  const goToPage = (index) => {
    lastScrolledPageRef.current = index;
    onPageChange(index);
    pageRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const bumpZoom = (delta) => {
    userZoomedRef.current = true;
    setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(z + delta).toFixed(2))));
  };

  return (
    <div className="flex h-full flex-col">
      {/* toolbar header */}
      <div className="flex w-full shrink-0 items-center justify-between bg-[#303030] px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xs">
        <span className="hidden sm:inline text-xs sm:text-sm font-semibold text-white">Answer Sheet</span>
        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2 sm:gap-3">
          {/* Zoom dark pill */}
          <div className="flex items-center gap-1.5 rounded-[8px] bg-[#242424] border border-white/10 px-2.5 py-1 text-white shadow-xs">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => bumpZoom(-0.1)}
              className="rounded p-0.5 hover:bg-white/10 cursor-pointer"
            >
              <ZoomOutIcon className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-8 text-center text-[11px] font-medium">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => bumpZoom(0.1)}
              className="rounded p-0.5 hover:bg-white/10 cursor-pointer"
            >
              <ZoomInIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Page nav dark pill */}
          <div className="flex items-center gap-1.5 rounded-[8px] bg-[#242424] border border-white/10 px-2.5 py-1 text-white shadow-xs">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 0}
              onClick={() => goToPage(currentPage - 1)}
              className="rounded p-0.5 hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] font-medium">
              Page {currentPage + 1} of {pageImages.length}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === pageImages.length - 1}
              onClick={() => goToPage(currentPage + 1)}
              className="rounded p-0.5 hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div ref={viewportRef} className="flex-1 overflow-auto bg-[#F4F4F5] p-4 sm:p-6">
        {pageImages.length > 0 ? (
          <div className="mx-auto flex flex-col items-center gap-6">
            {pageImages.map((page, index) => (
              <Page
                key={index}
                page={page}
                index={index}
                zoom={zoom}
                activeRegions={active?.regions?.filter((r) => r.page === index) ?? []}
                activeLabel={active?.label}
                allRegions={allAnswers}
                onSelectAnswer={onSelectAnswer}
                pageRef={(el) => {
                  pageRefs.current[index] = el;
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">No pages to display</div>
        )}
      </div>

      {active && active.regions.length > 1 && (
        <div className="border-t border-zinc-200 bg-brand-accent-soft px-4 py-2 text-center text-xs font-medium text-brand-accent">
          This answer spans pages {[...new Set(active.regions.map((r) => r.page + 1))].join(", ")}.
        </div>
      )}
    </div>
  );
}
