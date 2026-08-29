"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// mirrors the real 3-stage pipeline so the static Figma sparkle screen doesn't feel frozen
const STAGES = ["Reading question paper…", "Reading handwritten answers…", "Mapping answers to questions…", "Grading & generating feedback…"];

export default function LoadingScreen() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-4 py-20">
      <div className="m-auto flex flex-col items-center gap-3 text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand-accent-soft" />
          <Image src="/sparkle-icon.png" alt="" width={72} height={76} className="relative" priority />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">Extracting…</p>
        <p className="text-sm text-zinc-500 sm:text-base">This may take a while</p>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-brand-accent sm:mt-4 sm:text-sm">{STAGES[stage]}</p>
      </div>
    </div>
  );
}
