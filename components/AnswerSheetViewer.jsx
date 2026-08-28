"use client";

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon, ZoomOutIcon } from "./icons";

const VIEWPORT_PADDING = 48; // matches the p-6 on the scroll container below
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 3;

// one page image plus whichever highlight boxes land on it — pages render as a continuous stack
function Page({ page, index, zoom, regions, label, pageRef }) {
  return (
    <div ref={pageRef} data-page-index={index} className="relative mx-auto bg-white shadow-[var(--shadow-elevated)]" style={{ width: page.width * zoom, height: page.height * zoom }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- client-generated data URL, next/image doesn't apply */}
      <img src={page.dataUrl} alt={`Answer sheet page ${index + 1}`} className="block h-full w-full select-none" draggable={false} />
      {regions.map((r, i) => {
        const [ymin, xmin, ymax, xmax] = r.box;
        const style = {
          left: `${(xmin / 1000) * 100}%`,
          top: `${(ymin / 1000) * 100}%`,
          width: `${((xmax - xmin) / 1000) * 100}%`,
          height: `${((ymax - ymin) / 1000) * 100}%`,
        };
        return (
          <div key={i} className="absolute rounded-lg border-2 border-emerald-500 bg-emerald-500/15 shadow-sm" style={style}>
            <span className="absolute -top-6 -left-0.5 whitespace-nowrap rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function AnswerSheetViewer({ pageImages, currentPage, onPageChange, active }) {
  const [zoom, setZoom] = useState(1);
  const viewportRef = useRef(null);
  const pageRefs = useRef([]);
  const userZoomedRef = useRef(false); // once the user zooms manually, stop auto-fitting
  const lastScrolledPageRef = useRef(0); // guards against the scroll-tracker fighting a deliberate jump

  // a newly uploaded document should always start fitted to the viewer, not the user's last zoom
  useEffect(() => {
    userZoomedRef.current = false;
  }, [pageImages]);

  // fits the real photo/scan resolution to the available width — a phone photo is often 3000px+ wide;
  // pages in one document are assumed to share dimensions, so the first page sets the scale for all
  const fitToWidth = useCallback(() => {
    const container = viewportRef.current;
    const firstPage = pageImages[0];
    if (!container || !firstPage || userZoomedRef.current) return;
    const available = container.clientWidth - VIEWPORT_PADDING;
    if (available <= 0) return; // container isn't actually visible/measurable yet (e.g. hidden mobile tab)
    setZoom(Math.min(1, Math.max(MIN_ZOOM, available / firstPage.width)));
  }, [pageImages]);

  useLayoutEffect(fitToWidth, [fitToWidth]);

  // a ResizeObserver (not just a window resize listener) also fires when a hidden pane becomes
  // visible — e.g. switching from the "Questions" to "Answer Sheet" tab on mobile — which is
  // exactly the moment clientWidth goes from 0 to something real and needs a fit recompute
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => fitToWidth());
    observer.observe(container);
    return () => observer.disconnect();
  }, [fitToWidth]);

  // tracks which page is most visible while the teacher scrolls, and reports it upward so the
  // "Page X of Y" label and the prev/next buttons stay in sync with the actual scroll position
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;
        const index = Number(mostVisible.target.dataset.pageIndex);
        lastScrolledPageRef.current = index; // this update originates from scrolling, not a deliberate jump
        onPageChange(index);
      },
      { root: container, threshold: [0.25, 0.5, 0.75] }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-observe only when the page list itself changes
  }, [pageImages]);

  // scrolls to the target page only when it was requested externally (e.g. selecting a question),
  // not when currentPage merely echoes back a page the user already scrolled to themselves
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
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5">
        <span className="text-sm font-semibold text-brand-black">Answer Sheet</span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-zinc-500">
            <button type="button" aria-label="Zoom out" onClick={() => bumpZoom(-0.1)} className="rounded p-1 hover:bg-zinc-100">
              <ZoomOutIcon className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-xs">{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" onClick={() => bumpZoom(0.1)} className="rounded p-1 hover:bg-zinc-100">
              <ZoomInIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1 text-zinc-500">
            <button type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => goToPage(currentPage - 1)} className="rounded p-1 hover:bg-zinc-100 disabled:opacity-30">
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <span className="text-xs text-zinc-600">Page {currentPage + 1} of {pageImages.length}</span>
            <button type="button" aria-label="Next page" disabled={currentPage === pageImages.length - 1} onClick={() => goToPage(currentPage + 1)} className="rounded p-1 hover:bg-zinc-100 disabled:opacity-30">
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div ref={viewportRef} className="flex-1 overflow-auto bg-zinc-100 p-6">
        {pageImages.length > 0 ? (
          <div className="mx-auto flex flex-col items-center gap-6">
            {pageImages.map((page, index) => (
              <Page
                key={index}
                page={page}
                index={index}
                zoom={zoom}
                regions={active?.regions?.filter((r) => r.page === index) ?? []}
                label={active?.label}
                pageRef={(el) => { pageRefs.current[index] = el; }}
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
