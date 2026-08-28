import { describe, it, expect, vi, beforeEach } from "vitest";

// mock the AI boundary so this test proves the route's contract, not Gemini's behavior
vi.mock("@/lib/gemini", () => ({
  extractQuestions: vi.fn(),
  extractAnswerBlocks: vi.fn(),
  mergeAnswerBlocks: vi.fn(),
  mapAndGrade: vi.fn(),
}));

const gemini = await import("@/lib/gemini");
const { POST } = await import("../app/api/process/route.js");

function postRequest(body) {
  return new Request("http://localhost/api/process", { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/process", () => {
  it("rejects a request missing questionPages", async () => {
    const res = await POST(postRequest({ answerPages: [{ dataUrl: "x" }] }));
    expect(res.status).toBe(400);
  });

  it("rejects a request missing answerPages", async () => {
    const res = await POST(postRequest({ questionPages: [{ dataUrl: "x" }] }));
    expect(res.status).toBe(400);
  });

  it("returns a graded result for a matched question and flags an unmatched answer", async () => {
    gemini.extractQuestions.mockResolvedValue([{ id: "q0", number: "1", subpart: null, text: "What is 2+2?", maxMarks: 2 }]);
    gemini.extractAnswerBlocks.mockResolvedValue([{ labelNumber: "1", labelSubpart: null, text: "4", page: 0, box: [0, 0, 10, 10] }]);
    gemini.mergeAnswerBlocks.mockReturnValue([
      { id: "a0", labelNumber: "1", labelSubpart: null, text: "4", regions: [{ page: 0, box: [0, 0, 10, 10] }] },
      { id: "a1", labelNumber: null, labelSubpart: null, text: "stray note", regions: [] },
    ]);
    gemini.mapAndGrade.mockResolvedValue([
      { questionIndex: 0, answerId: "a0", score: 2, maxMarks: 2, correctness: "correct", feedback: "Correct." },
    ]);

    const res = await POST(postRequest({ questionPages: [{ dataUrl: "q" }], answerPages: [{ dataUrl: "a" }] }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.results).toHaveLength(1);
    expect(data.results[0].answer.id).toBe("a0");
    expect(data.results[0].score).toBe(2);
    expect(data.unmatchedAnswers.map((a) => a.id)).toEqual(["a1"]);
  });

  it("marks a question unanswered when no answer is matched", async () => {
    gemini.extractQuestions.mockResolvedValue([{ id: "q0", number: "1", subpart: null, text: "Unanswered?", maxMarks: 5 }]);
    gemini.extractAnswerBlocks.mockResolvedValue([]);
    gemini.mergeAnswerBlocks.mockReturnValue([]);
    gemini.mapAndGrade.mockResolvedValue([
      { questionIndex: 0, answerId: null, score: 0, maxMarks: 5, correctness: "unanswered", feedback: "Not attempted." },
    ]);

    const res = await POST(postRequest({ questionPages: [{ dataUrl: "q" }], answerPages: [{ dataUrl: "a" }] }));
    const data = await res.json();

    expect(data.results[0].correctness).toBe("unanswered");
    expect(data.results[0].answer).toBeNull();
  });

  it("propagates a review flag and reason when the model marks a grading uncertain", async () => {
    gemini.extractQuestions.mockResolvedValue([{ id: "q0", number: "6", subpart: null, text: "Open-ended essay question.", maxMarks: 4 }]);
    gemini.extractAnswerBlocks.mockResolvedValue([{ labelNumber: "6", labelSubpart: null, text: "a partially legible essay", page: 0, box: [0, 0, 10, 10] }]);
    gemini.mergeAnswerBlocks.mockReturnValue([{ id: "a0", labelNumber: "6", labelSubpart: null, text: "a partially legible essay", regions: [{ page: 0, box: [0, 0, 10, 10] }] }]);
    gemini.mapAndGrade.mockResolvedValue([
      { questionIndex: 0, answerId: "a0", score: 3, maxMarks: 4, correctness: "partial", feedback: "Good attempt.", needsReview: true, reviewReason: "Handwriting partially illegible" },
    ]);

    const res = await POST(postRequest({ questionPages: [{ dataUrl: "q" }], answerPages: [{ dataUrl: "a" }] }));
    const data = await res.json();

    expect(data.results[0].needsReview).toBe(true);
    expect(data.results[0].reviewReason).toBe("Handwriting partially illegible");
  });

  it("never surfaces a review reason when needsReview is false, even if the model sends one", async () => {
    gemini.extractQuestions.mockResolvedValue([{ id: "q0", number: "1", subpart: null, text: "What is 2+2?", maxMarks: 2 }]);
    gemini.extractAnswerBlocks.mockResolvedValue([{ labelNumber: "1", labelSubpart: null, text: "4", page: 0, box: [0, 0, 10, 10] }]);
    gemini.mergeAnswerBlocks.mockReturnValue([{ id: "a0", labelNumber: "1", labelSubpart: null, text: "4", regions: [{ page: 0, box: [0, 0, 10, 10] }] }]);
    gemini.mapAndGrade.mockResolvedValue([
      { questionIndex: 0, answerId: "a0", score: 2, maxMarks: 2, correctness: "correct", feedback: "Correct.", needsReview: false, reviewReason: "stray text the model shouldn't have sent" },
    ]);

    const res = await POST(postRequest({ questionPages: [{ dataUrl: "q" }], answerPages: [{ dataUrl: "a" }] }));
    const data = await res.json();

    expect(data.results[0].needsReview).toBe(false);
    expect(data.results[0].reviewReason).toBeNull();
  });

  it("turns an upstream Gemini failure into a 500 with a safe message", async () => {
    gemini.extractQuestions.mockRejectedValue(new Error("Gemini API error (503): boom"));
    gemini.extractAnswerBlocks.mockResolvedValue([]);

    const res = await POST(postRequest({ questionPages: [{ dataUrl: "q" }], answerPages: [{ dataUrl: "a" }] }));
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.error).toMatch(/Gemini API error/);
  });
});
