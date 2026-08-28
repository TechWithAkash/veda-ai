import { describe, it, expect } from "vitest";
import { normalizeLabel, labelsMatch, sanitizeBox, matchByLabel, scoreTone } from "../lib/matching.js";

describe("normalizeLabel", () => {
  it("treats '11 (a)', '11a' and '11 a' as the same key", () => {
    expect(normalizeLabel("11", "a")).toBe(normalizeLabel("11a", null));
    expect(normalizeLabel("11", "a")).toBe(normalizeLabel("11", " a "));
  });

  it("returns just the number when there is no subpart", () => {
    expect(normalizeLabel("4", null)).toBe("4");
  });
});

describe("labelsMatch", () => {
  it("matches a question to an answer with the same written label", () => {
    const q = { number: "11", subpart: "b" };
    const a = { labelNumber: "11", labelSubpart: "b" };
    expect(labelsMatch(q, a)).toBe(true);
  });

  it("does not match when the answer has no label at all", () => {
    const q = { number: "2", subpart: null };
    const a = { labelNumber: null, labelSubpart: null };
    expect(labelsMatch(q, a)).toBe(false);
  });
});

describe("sanitizeBox", () => {
  it("passes through a valid box unchanged", () => {
    expect(sanitizeBox([100, 100, 300, 400])).toEqual([100, 100, 300, 400]);
  });

  it("clamps out-of-range coordinates into 0-1000", () => {
    expect(sanitizeBox([-50, 0, 1200, 500])).toEqual([0, 0, 1000, 500]);
  });

  it("rejects a degenerate (zero-area) box", () => {
    expect(sanitizeBox([100, 100, 100, 400])).toBeNull();
  });

  it("rejects a malformed box shape", () => {
    expect(sanitizeBox([1, 2, 3])).toBeNull();
    expect(sanitizeBox(null)).toBeNull();
  });
});

describe("matchByLabel", () => {
  it("pairs each question with the answer that carries its exact label", () => {
    const questions = [
      { id: "q0", number: "1", subpart: null },
      { id: "q1", number: "11", subpart: "a" },
      { id: "q2", number: "11", subpart: "b" },
    ];
    const answers = [
      { id: "a0", labelNumber: "11", labelSubpart: "b" },
      { id: "a1", labelNumber: "1", labelSubpart: null },
    ];
    const pairs = matchByLabel(questions, answers);
    expect(pairs.get("q0")).toBe("a1");
    expect(pairs.get("q2")).toBe("a0");
    expect(pairs.has("q1")).toBe(false);
  });

  it("never assigns the same answer to two questions", () => {
    const questions = [
      { id: "q0", number: "5", subpart: null },
      { id: "q1", number: "5", subpart: null },
    ];
    const answers = [{ id: "a0", labelNumber: "5", labelSubpart: null }];
    const pairs = matchByLabel(questions, answers);
    expect(pairs.size).toBe(1);
  });
});

describe("scoreTone", () => {
  it("is unanswered regardless of score when marked unanswered", () => {
    expect(scoreTone(5, 5, "unanswered")).toBe("unanswered");
  });

  it("is full at or above 99% of max marks", () => {
    expect(scoreTone(5, 5, "correct")).toBe("full");
  });

  it("is partial between 50% and 99%", () => {
    expect(scoreTone(3, 5, "partial")).toBe("partial");
  });

  it("is low below 50%", () => {
    expect(scoreTone(1, 5, "incorrect")).toBe("low");
  });
});
