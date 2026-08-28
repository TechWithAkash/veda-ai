// hidden by default, shown only by the print stylesheet — lets a teacher "print" a clean grade
// summary to paper or, via the browser's print dialog, save it straight to PDF with no extra
// dependency (no export library, no server round-trip)
export default function SummaryReport({ results, unmatchedAnswers }) {
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const totalMax = results.reduce((sum, r) => sum + r.maxMarks, 0);
  const percentage = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
  const unansweredCount = results.filter((r) => r.correctness === "unanswered").length;
  const reviewCount = results.filter((r) => r.needsReview).length;

  return (
    <div className="print-only px-12 py-10 text-black">
      <h1 className="text-2xl font-bold">Grading Summary</h1>
      <p className="mt-1 text-sm text-zinc-600">Generated {new Date().toLocaleDateString()} · VedaAI AI Teacher&apos;s Toolkit</p>

      <div className="mt-6 flex gap-10">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Total Score</p>
          <p className="text-2xl font-bold">{totalScore} / {totalMax} <span className="text-base font-normal text-zinc-500">({percentage}%)</span></p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Unanswered</p>
          <p className="text-2xl font-bold">{unansweredCount}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Unmatched Answers</p>
          <p className="text-2xl font-bold">{unmatchedAnswers.length}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Flagged for Review</p>
          <p className="text-2xl font-bold">{reviewCount}</p>
        </div>
      </div>

      <table className="mt-8 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-black text-left">
            <th className="py-2 pr-3">Q#</th>
            <th className="py-2 pr-3">Question</th>
            <th className="py-2 pr-3">Score</th>
            <th className="py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.question.id} className="border-b border-zinc-300 align-top">
              <td className="py-2 pr-3">{r.question.number}{r.question.subpart ? `(${r.question.subpart})` : ""}</td>
              <td className="py-2 pr-3">{r.question.text}</td>
              <td className="py-2 pr-3">{r.score}/{r.maxMarks}</td>
              <td className="py-2 capitalize">
                {r.correctness}
                {r.needsReview && <span> — review suggested{r.reviewReason ? ` (${r.reviewReason})` : ""}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {unmatchedAnswers.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Answers not matched to any question</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {unmatchedAnswers.map((a) => (
              <li key={a.id}>{a.text}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
