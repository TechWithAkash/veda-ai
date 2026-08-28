import Image from "next/image";
import { ArrowLeftIcon, ClipboardIcon, HelpIcon, BellIcon, SparkleIcon, MenuIcon, ChevronDownIcon } from "./icons";

// notification bell is identical on both breakpoints, so it's shared instead of duplicated
function BellWithDot() {
  return (
    <span className="relative">
      <BellIcon className="h-5 w-5" />
      <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-brand-accent" />
    </span>
  );
}

export default function Topbar({ onMenuClick, onBack, canGoBack = true }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 shadow-[var(--shadow-card)] sm:px-6">
      {/* mobile: logo + wordmark stands in for the hidden sidebar's brand */}
      <div className="flex items-center gap-2.5 lg:hidden">
        {onBack && canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to upload"
            className="flex items-center justify-center rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4 text-zinc-600" />
          </button>
        ) : (
          <ArrowLeftIcon className="h-4 w-4 text-zinc-600 opacity-40" />
        )}
        <Image src="/vedai_logo.png" alt="VedaAI" width={24} height={24} className="rounded-[6px]" />
        <span className="text-base font-bold tracking-tight text-brand-black">VedaAI</span>
      </div>
      {/* desktop: breadcrumb back to the exams list */}
      <div className="hidden items-center gap-3 text-sm text-zinc-600 lg:flex">
        {onBack && canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to upload"
            className="flex items-center gap-2 rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <ClipboardIcon className="h-4 w-4" />
            <span className="font-medium text-brand-black">Exams</span>
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <ArrowLeftIcon className="h-4 w-4 opacity-40" />
            <ClipboardIcon className="h-4 w-4" />
            <span className="font-medium text-brand-black">Exams</span>
          </div>
        )}
      </div>

      {/* mobile: bell, avatar, then the drawer toggle */}
      <div className="flex items-center gap-3 text-zinc-500 lg:hidden">
        <BellWithDot />
        <Image src="/profile-default.png" alt="Madhur Rastogi" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
        <button type="button" onClick={onMenuClick} aria-label="Toggle menu" className="rounded-md p-1.5 hover:bg-zinc-100">
          <MenuIcon className="h-5 w-5" />
        </button>
      </div>
      {/* desktop: full icon set + name, no drawer toggle needed */}
      <div className="hidden items-center gap-3 text-zinc-500 lg:flex">
        <HelpIcon className="h-5 w-5" />
        <BellWithDot />
        <SparkleIcon className="h-5 w-5 text-brand-accent" />
        <span className="mx-1 h-6 w-px bg-zinc-200" />
        <button type="button" className="flex items-center gap-2">
          <Image src="/profile-default.png" alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
          <span className="text-sm font-medium text-brand-black">Madhur Rastogi</span>
          <ChevronDownIcon className="h-4 w-4 text-zinc-400" />
        </button>
      </div>
    </header>
  );
}
