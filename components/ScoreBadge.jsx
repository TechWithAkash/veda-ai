import { scoreTone } from "@/lib/matching";

// rounds to 1 decimal so AI-generated scores like 4.333 don't look broken in the UI
function round(n) {
  return Math.round(n * 10) / 10;
}

const TONE_CLASSES = {
  full: "bg-emerald-100 text-emerald-700",
  partial: "bg-amber-100 text-amber-700",
  low: "bg-rose-100 text-rose-700",
  unanswered: "bg-zinc-100 text-zinc-500",
};

export default function ScoreBadge({ score, maxMarks, correctness }) {
  const tone = scoreTone(score, maxMarks, correctness);
  const label = correctness === "unanswered" ? "Not answered" : `${round(score)}/${round(maxMarks)}`;
  return <span className={`shrink-0 rounded-badge px-2.5 py-1 text-xs font-semibold ${TONE_CLASSES[tone]}`}>{label}</span>;
}
