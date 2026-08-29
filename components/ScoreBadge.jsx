import { scoreTone } from "@/lib/matching";

// rounds to 1 decimal so AI-generated scores like 4.333 don't look broken in the UI
function round(n) {
  return Math.round(n * 10) / 10;
}

const TONE_CLASSES = {
  full: "bg-[#E8F8EE] text-[#12B76A] border border-[#12B76A]/20",
  partial: "bg-[#FEF6EE] text-[#F79009] border border-[#F79009]/20",
  low: "bg-[#FEF3F2] text-[#F04438] border border-[#F04438]/20",
  unanswered: "bg-zinc-100 text-zinc-500 border border-zinc-200",
};

export default function ScoreBadge({ score, maxMarks, correctness }) {
  const tone = scoreTone(score, maxMarks, correctness);
  const label = correctness === "unanswered" ? "Not answered" : `${round(score)}/${round(maxMarks)}`;
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE_CLASSES[tone]}`}>{label}</span>;
}
