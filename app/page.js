"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import UploadScreen from "@/components/UploadScreen";
import LoadingScreen from "@/components/LoadingScreen";
import MappingScreen from "@/components/MappingScreen";
import { HomeView, ClassroomView, AssignmentsView, LibraryView } from "@/components/PlatformViews";
import { filesToPageImages } from "@/lib/pdf";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Exams"); // Exams | Home | My Classroom | Assignments | My Library
  const [stage, setStage] = useState("upload"); // upload | loading | mapping | error
  const [error, setError] = useState(null);
  const [rasterized, setRasterized] = useState(null); // cached page images, so a retry can skip re-rasterizing
  const [mappingData, setMappingData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // sends already-rasterized pages to the API and moves to the resulting stage
  const runProcess = async (questionPages, answerPages) => {
    setStage("loading");
    setError(null);
    try {
      const res = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionPages: questionPages.map((p) => ({ dataUrl: p.dataUrl })),
          answerPages: answerPages.map((p) => ({ dataUrl: p.dataUrl })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed.");
      setMappingData({ ...data, answerPageImages: answerPages });
      setStage("mapping");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStage("error");
    }
  };

  const handleStartMapping = async ({ questionFiles, answerFiles }) => {
    setStage("loading");
    try {
      const [questionPages, answerPages] = await Promise.all([filesToPageImages(questionFiles), filesToPageImages(answerFiles)]);
      setRasterized({ questionPages, answerPages });
      await runProcess(questionPages, answerPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read the uploaded files.");
      setStage("error");
    }
  };

  const retry = () => {
    if (rasterized) runProcess(rasterized.questionPages, rasterized.answerPages);
    else setStage("upload");
  };

  const startOver = () => {
    setMappingData(null);
    setRasterized(null);
    setError(null);
    setStage("upload");
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    // gray page canvas; sidebar, topbar, and content each float independently with their own rounded corners, per the Figma frame
    <div className="flex h-dvh w-full gap-4 bg-[#E4E4E7] p-3.5 sm:gap-4 sm:p-4">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={selectTab}
        stage={stage}
        className={`fixed inset-y-0 left-0 z-30 flex lg:static ${sidebarOpen ? "" : "hidden lg:flex"}`}
      />
      {sidebarOpen && <button type="button" aria-label="Close menu" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-20 bg-black/30 lg:hidden" />}

      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen((v) => !v)} onBack={startOver} canGoBack={activeTab === "Exams" && stage !== "upload"} />

        <div className="flex flex-1 flex-col overflow-hidden">
          {activeTab === "Home" && (
            <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
              <HomeView onGoToExams={() => setActiveTab("Exams")} />
            </div>
          )}
          {activeTab === "My Classroom" && (
            <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
              <ClassroomView onGoToExams={() => setActiveTab("Exams")} />
            </div>
          )}
          {activeTab === "Assignments" && (
            <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
              <AssignmentsView onGoToExams={() => setActiveTab("Exams")} />
            </div>
          )}
          {activeTab === "My Library" && (
            <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
              <LibraryView onGoToExams={() => setActiveTab("Exams")} />
            </div>
          )}

          {activeTab === "Exams" && (
            <>
              {stage === "upload" && <UploadScreen onStartMapping={handleStartMapping} />}
              {stage === "loading" && (
                <div className="flex flex-1 flex-col overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
                  <LoadingScreen />
                </div>
              )}

              {stage === "error" && (
                <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
                  <div className="flex flex-1 flex-col overflow-y-auto px-4 py-10">
                    <div className="m-auto flex flex-col items-center gap-3 text-center">
                      <p className="text-sm font-semibold text-red-600">Something went wrong</p>
                      <p className="max-w-md text-sm text-zinc-500">{error}</p>
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={retry} className="rounded-pill bg-brand-black px-5 py-2 text-sm font-semibold text-white shadow-[var(--shadow-dark)] hover:bg-brand-hover">Try again</button>
                        <button type="button" onClick={startOver} className="rounded-pill border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50">Upload different files</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {stage === "mapping" && mappingData && mappingData.results.length === 0 && (
                <div className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-zinc-200/90 bg-white shadow-[var(--shadow-card)]">
                  <div className="flex flex-1 flex-col overflow-y-auto px-4 py-10">
                    <div className="m-auto flex flex-col items-center gap-2 text-center">
                      <p className="text-sm font-semibold text-brand-black">No questions found</p>
                      <p className="max-w-md text-sm text-zinc-500">We couldn&apos;t find any questions in the uploaded file — check it&apos;s the right document and try again.</p>
                      <button type="button" onClick={startOver} className="mt-3 rounded-pill bg-brand-black px-5 py-2 text-sm font-semibold text-white shadow-[var(--shadow-dark)] hover:bg-brand-hover">Upload different files</button>
                    </div>
                  </div>
                </div>
              )}

              {stage === "mapping" && mappingData && mappingData.results.length > 0 && (
                <MappingScreen results={mappingData.results} unmatchedAnswers={mappingData.unmatchedAnswers} answerPages={mappingData.answerPageImages} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
