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

export default function Sidebar({ className = "", activeTab = "Exams", onSelectTab }) {
  const [collapsed, setCollapsed] = useState(false);

  // Auto-expand sidebar when resizing below desktop breakpoint
  useEffect(() => {
    const handleResize = () => { if (window.innerWidth < 1024) setCollapsed(false); };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <aside className={`flex w-64 shrink-0 flex-col rounded-2xl border border-zinc-200 bg-white px-4 py-5 shadow-[var(--shadow-card)] transition-[width] duration-200 ${collapsed ? "lg:w-[76px] lg:px-2" : "lg:w-64"} ${className}`}>
      <div className={`flex items-center px-1 ${collapsed ? "justify-center" : "justify-between"}`}>
        <div className="flex items-center gap-2.5">
          <Image src="/vedai_logo.png" alt="VedaAI" width={32} height={32} className="shrink-0 rounded-[8px]" priority />
          {!collapsed && <span className="font-sans text-lg font-bold tracking-tight text-brand-black">VedaAI</span>}
        </div>
        {!collapsed && (
          <button type="button" aria-label="Collapse sidebar" onClick={() => setCollapsed(true)} className="hidden rounded-md p-1 text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600 lg:block cursor-pointer">
            <PanelToggleIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {collapsed ? (
        <button type="button" aria-label="AI Teacher's Toolkit" onClick={() => onSelectTab && onSelectTab("Home")} className="mx-auto mt-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-accent bg-brand-black text-white shadow-[var(--shadow-dark)] transition-colors hover:bg-brand-hover cursor-pointer">
          <SparkleIcon className="h-4 w-4 text-brand-accent" />
        </button>
      ) : (
        <button type="button" onClick={() => onSelectTab && onSelectTab("Home")} className="mt-5 flex w-full items-center justify-center gap-2 rounded-pill border-2 border-brand-accent bg-brand-black px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-dark)] transition-colors hover:bg-brand-hover cursor-pointer">
          <SparkleIcon className="h-4 w-4 text-brand-accent" />
          AI Teacher&apos;s Toolkit
        </button>
      )}

      <nav className={`mt-6 flex flex-1 flex-col gap-1 ${collapsed ? "items-center" : ""}`}>
        {NAV_ITEMS.map(({ label, icon: Icon }) => {
          const isActive = label === activeTab;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectTab && onSelectTab(label)}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3 rounded-control border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive ? "border-zinc-200 bg-zinc-100 text-zinc-900 font-bold" : "border-transparent text-zinc-600 hover:bg-zinc-50"
              } ${collapsed ? "w-11 justify-center px-0" : "w-full"}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && label}
            </button>
          );
        })}
      </nav>

      {collapsed ? (
        <a href="#" title="Settings" aria-label="Settings" className="mx-auto flex h-9 w-9 items-center justify-center rounded-control text-zinc-600 hover:bg-zinc-50">
          <SettingsIcon className="h-4 w-4" />
        </a>
      ) : (
        <a href="#" className="flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50">
          <SettingsIcon className="h-4 w-4" />
          Settings
        </a>
      )}

      {collapsed ? (
        <Image src="/college-logo.png" alt="Delhi Public School" title="Delhi Public School" width={32} height={32} className="mx-auto mt-3 h-8 w-8 rounded-full object-cover" />
      ) : (
        <div className="mt-3 flex items-center gap-3 rounded-card border border-zinc-200 px-3 py-2.5 shadow-[var(--shadow-card)]">
          <Image src="/college-logo.png" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-brand-black">Delhi Public School</p>
            <p className="truncate text-xs text-zinc-500">Bokaro Steel City</p>
          </div>
        </div>
      )}

      {collapsed && (
        <button type="button" aria-label="Expand sidebar" onClick={() => setCollapsed(false)} className="mx-auto mt-3 flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600">
          <DoubleChevronRightIcon className="h-4 w-4" />
        </button>
      )}
    </aside>
  );
}
