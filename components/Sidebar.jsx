"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { HomeIcon, ClassroomIcon, AssignmentsIcon, ExamsIcon, LibraryIcon, SettingsIcon, SparkleIcon, PanelToggleIcon, DoubleChevronRightIcon } from "./icons";

// Sidebar navigation items
const NAV_ITEMS = [
  { label: "Home", icon: HomeIcon },
  { label: "My Classroom", icon: ClassroomIcon },
  { label: "Assignments", icon: AssignmentsIcon },
  { label: "Exams", icon: ExamsIcon },
  { label: "My Library", icon: LibraryIcon },
];

export default function Sidebar({ className = "", activeTab = "Exams", onSelectTab, stage = "upload" }) {
  const [userToggledCollapsed, setUserToggledCollapsed] = useState(null);
  const [prevStage, setPrevStage] = useState(stage);

  // Reset user toggle override when stage changes
  if (prevStage !== stage) {
    setPrevStage(stage);
    setUserToggledCollapsed(null);
  }

  const collapsed = userToggledCollapsed ?? (stage === "mapping" || stage === "loading");

  // Auto-expand sidebar when resizing below desktop breakpoint
  useEffect(() => {
    const handleResize = () => { if (window.innerWidth < 1024) setUserToggledCollapsed(false); };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <aside className={`flex w-[268px] shrink-0 flex-col rounded-[26px] border border-zinc-200/90 bg-white p-4 shadow-[var(--shadow-card)] transition-[width] duration-200 ${collapsed ? "lg:w-[76px] lg:p-2.5" : "lg:w-[268px]"} ${className}`}>
      <div className={`flex items-center px-1 ${collapsed ? "justify-center" : "justify-between"}`}>
        <div className="flex items-center gap-2.5">
          <Image src="/vedai_logo.png" alt="VedaAI" width={36} height={36} className="h-9 w-9 shrink-0 rounded-[10px]" priority />
          {!collapsed && <span className="font-sans text-[22px] font-extrabold tracking-tight text-brand-black">VedaAI</span>}
        </div>
        {!collapsed && (
          <button type="button" aria-label="Collapse sidebar" onClick={() => setUserToggledCollapsed(true)} className="hidden rounded-md p-1 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600 lg:block cursor-pointer">
            <PanelToggleIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {collapsed ? (
        <button
          type="button"
          aria-label="AI Teacher's Toolkit"
          onClick={() => onSelectTab && onSelectTab("Home")}
          className="mx-auto mt-7 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FF6B35] bg-[#242424] text-white shadow-[0_0_12px_rgba(255,86,35,0.35)] transition-colors hover:bg-black cursor-pointer"
        >
          <SparkleIcon className="h-4 w-4 text-white" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onSelectTab && onSelectTab("Home")}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#FF6B35] bg-[#242424] px-4 py-3 text-[14px] font-bold text-white shadow-[0_0_16px_rgba(255,86,35,0.35)] ring-2 ring-[#FF5623]/25 transition-all hover:bg-black cursor-pointer"
        >
          <SparkleIcon className="h-4 w-4 text-white" />
          AI Teacher&apos;s Toolkit
        </button>
      )}

      <nav className={`mt-7 flex flex-1 flex-col gap-1.5 ${collapsed ? "items-center" : ""}`}>
        {NAV_ITEMS.map(({ label, icon: Icon }) => {
          const isActive = label === activeTab;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectTab && onSelectTab(label)}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3.5 rounded-2xl px-4 py-3 text-[15px] transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#F2F2F4] text-[#18181B] font-semibold"
                  : "text-[#71717A] font-medium hover:bg-zinc-50 hover:text-zinc-900"
              } ${collapsed ? "w-11 justify-center px-0" : "w-full"}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && label}
            </button>
          );
        })}
      </nav>

      {collapsed ? (
        <div className="mx-auto mt-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-2xs">
          <Image src="/college-logo.png" alt="Delhi Public School" title="Delhi Public School" width={38} height={38} className="h-9 w-9 object-contain" />
        </div>
      ) : (
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-[#F2F2F4] p-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-2xs">
            <Image src="/college-logo.png" alt="Delhi Public School" width={38} height={38} className="h-9 w-9 object-contain" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold text-zinc-900 leading-tight">Delhi Public School</p>
            <p className="truncate text-xs font-normal text-zinc-500 mt-0.5">Bokaro Steel City</p>
          </div>
        </div>
      )}

      {collapsed && (
        <button type="button" aria-label="Expand sidebar" onClick={() => setUserToggledCollapsed(false)} className="mx-auto mt-3 flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600 cursor-pointer">
          <DoubleChevronRightIcon className="h-4 w-4" />
        </button>
      )}
    </aside>
  );
}
