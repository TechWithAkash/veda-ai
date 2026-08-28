// Utilities for label normalization, bounding box sanitization, and question-answer matching

// Strips prefixes like "Q", "Question", leading zeros, etc. to get a clean number like "1", "2"
export function cleanNumber(val) {
  if (!val) return "";
  let s = String(val).trim().replace(/^(question|ans|answer|q)[\s.:_-]*/i, "");
  s = s.replace(/[^a-zA-Z0-9]/g, "");
  if (/^\d+$/.test(s)) {
    return String(parseInt(s, 10));
  }
  return s;
}

export function normalizeLabel(number, subpart) {
  let n = String(number ?? "").trim().toLowerCase();
  // Strip common question/answer prefixes like "q.", "q", "question", "ans.", "ans"
  n = n.replace(/^(question|ans|answer|q)[\s.:_-]*/i, "").replace(/[^a-z0-9]/g, "");
  const s = String(subpart ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return s ? `${n}${s}` : n;
}

// Returns true if student answer label matches printed question label
export function labelsMatch(question, answer) {
  if (!answer.labelNumber) return false;
  return normalizeLabel(question.number, question.subpart) === normalizeLabel(answer.labelNumber, answer.labelSubpart);
}

// Clamps bounding box coordinates [ymin, xmin, ymax, xmax] to [0, 1000] and validates non-zero area
export function sanitizeBox(box) {
  if (!Array.isArray(box) || box.length !== 4) return null;
  const [ymin, xmin, ymax, xmax] = box.map((n) => Math.max(0, Math.min(1000, Number(n) || 0)));
  if (ymax <= ymin || xmax <= xmin) return null;
  return [ymin, xmin, ymax, xmax];
}

// Deterministically pairs answers to questions by written label before AI fallback
export function matchByLabel(questions, answers) {
  const usedAnswerIds = new Set();
  const pairs = new Map();
  for (const q of questions) {
    const hit = answers.find((a) => !usedAnswerIds.has(a.id) && labelsMatch(q, a));
    if (hit) {
      pairs.set(q.id, hit.id);
      usedAnswerIds.add(hit.id);
    }
  }
  return pairs;
}

// Maps score ratio to visual score tone (full, partial, low, unanswered)
export function scoreTone(score, maxMarks, correctness) {
  if (correctness === "unanswered") return "unanswered";
  const ratio = maxMarks > 0 ? score / maxMarks : 0;
  if (ratio >= 0.99) return "full";
  if (ratio >= 0.5) return "partial";
  return "low";
}
