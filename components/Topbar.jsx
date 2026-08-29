import Image from "next/image";
import { ArrowLeftIcon, ClipboardIcon, HelpIcon, BellIcon, FourPointStarIcon, MenuIcon, ChevronDownIcon } from "./icons";

function BellWithDot() {
  return (
    <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-800 transition-colors hover:bg-zinc-200/80 cursor-pointer">
      <BellIcon className="h-4 w-4" />
      <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#FF5623] ring-2 ring-white" />
    </div>
  );
}

export default function Topbar({ onMenuClick, onBack, canGoBack = true }) {
  return (
    <header className="flex h-[52px] shrink-0 items-center justify-between rounded-2xl border border-zinc-200 bg-[#fafafa] px-4 shadow-[var(--shadow-card)] sm:px-5">
      {/* mobile: back arrow + VedaAI logo + wordmark */}
      <div className="flex items-center gap-2.5 lg:hidden">
        {onBack && canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to upload"
            className="flex items-center gap-2 text-[#303030] cursor-pointer"
          >
            <ArrowLeftIcon className="h-5 w-5 text-[#303030] stroke-[2.5]" />
            <Image src="/vedai_logo.png" alt="VedaAI" width={24} height={24} className="rounded-[6px]" priority />
            <span className="text-[18px] font-extrabold tracking-tight text-[#303030]">VedaAI</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 text-[#303030]">
            <ArrowLeftIcon className="h-5 w-5 text-[#303030] stroke-[2.5]" />
            <Image src="/vedai_logo.png" alt="VedaAI" width={24} height={24} className="rounded-[6px]" priority />
            <span className="text-[18px] font-extrabold tracking-tight text-[#303030]">VedaAI</span>
          </div>
        )}
      </div>
      {/* desktop: circular back button + Exams breadcrumb */}
      <div className="hidden items-center gap-3 text-sm text-zinc-600 lg:flex">
        {onBack && canGoBack ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back to upload"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-2xs border border-zinc-100 text-zinc-900 hover:bg-zinc-50 hover:shadow-xs transition-all cursor-pointer"
            >
              <ArrowLeftIcon className="h-4 w-4 text-zinc-900" />
            </button>
            <div className="flex items-center gap-1.5 text-zinc-400">
              <ClipboardIcon className="h-4 w-4 text-zinc-400" />
              <span className="text-sm font-semibold text-zinc-400">Exams</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-50 border border-zinc-100/60 text-zinc-400 opacity-40">
              <ArrowLeftIcon className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-1.5 text-zinc-400">
              <ClipboardIcon className="h-4 w-4 text-zinc-400" />
              <span className="text-sm font-semibold text-zinc-400">Exams</span>
            </div>
          </div>
        )}
      </div>

      {/* mobile: bell, avatar, then the drawer toggle */}
      <div className="flex items-center gap-2 text-zinc-500 lg:hidden">
        <BellWithDot />
        <Image src="/profile-default.png" alt="Madhur Rastogi" width={30} height={30} className="h-7 w-7 rounded-full object-cover" />
        <button type="button" onClick={onMenuClick} aria-label="Toggle menu" className="rounded-md p-1.5 hover:bg-zinc-100">
          <MenuIcon className="h-5 w-5" />
        </button>
      </div>
      {/* desktop: circular icon buttons + profile button */}
      <div className="hidden items-center gap-2 lg:flex">
        <button
          type="button"
          aria-label="Help"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-800 transition-colors hover:bg-zinc-200/80 cursor-pointer"
        >
          <HelpIcon className="h-4 w-4" />
        </button>

        <BellWithDot />

        <button
          type="button"
          aria-label="AI Tools"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-800 transition-colors hover:bg-zinc-200/80 cursor-pointer"
        >
          <FourPointStarIcon className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-zinc-200" />

        <button type="button" className="flex items-center gap-2 rounded-full py-0.5 pl-1 pr-1.5 hover:bg-zinc-50 cursor-pointer">
          <Image src="/profile-default.png" alt="" width={30} height={30} className="h-7 w-7 rounded-full object-cover shadow-2xs" />
          <span className="text-xs font-semibold text-[#303030]">Madhur Rastogi</span>
          <ChevronDownIcon className="h-3.5 w-3.5 text-zinc-400" />
        </button>
      </div>
    </header>
  );
}
