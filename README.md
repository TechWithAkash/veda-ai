# AI Assessment Extraction & Answer Mapping

A teacher uploads a question paper and one student's handwritten answer sheet. The app extracts every question, extracts and locates every answer, maps them together, and grades them — clicking a question highlights the exact region of the answer sheet where that answer was found.

Built for the VedaAI hiring assignment. See [`Architecture.md`](./Architecture.md) for the full design rationale, priority calls, and self-review.

## Approach

Three sequential AI stages, kept as separate functions so each is independently inspectable and testable:

1. **`extractQuestions`** — reads the question paper images, returns every question in printed order, with labelled sub-parts (`11(a)`, `11(b)`) split into separate entries.
2. **`extractAnswerBlocks`** — reads the answer sheet images, returns every handwritten answer block with a transcription and a bounding box on its page.
3. **`mapAndGrade`** — pairs questions to answers and grades each pairing.

Step 3 is deliberately hybrid, not a single AI call: a **deterministic pass** (`lib/matching.js`) first pairs any answer to its question by matching the student's written label (normalizing `"11 (a)"` / `"11a"` / `"11 a"` into the same key) — no guessing needed there. Only the leftover, unlabeled, or mismatched answers are handed to the model to match by content. Grading (score + feedback) always goes through the model, since no answer key is provided.

Bounding boxes and every AI response are validated and clamped in code before they ever reach UI state (`sanitizeBox` in `lib/matching.js`) — a malformed or out-of-range box degrades to a text-only answer instead of breaking the overlay.

## AI model used

**Google Gemini (`gemini-3.6-flash` by default, override with `GEMINI_MODEL`)** — chosen because it's free-tier, natively multimodal (reads the images directly), supports structured JSON output via a response schema, and has documented bounding-box grounding, which none of the other free-tier vision APIs offer as a first-class feature.

## Beyond the brief

Three additions aimed at what a real teacher — and a real AI-focused engineering review — would actually care about:

- **"Review suggested" flags on uncertain gradings.** Since no rubric exists, every score is inherently AI best-effort — but presenting all of them with equal confidence would be dishonest. The grading prompt is explicitly calibrated to flag a specific grading (not every grading) when the handwriting was hard to read, the question is open-ended enough that graders could reasonably disagree, or the match itself was a content-based guess rather than a labelled one. This is the same "hybrid AI + rule-based" judgment the role is built around, applied to AI *reliability* itself rather than just extraction.
- **Keyboard navigation** (`↑`/`↓` between questions, with focus and scroll kept in sync) — a small thing, but a teacher grading 30 papers will use it constantly.
- **One-click grading summary**, printable or savable straight to PDF via the browser's native print dialog (no export library, no server round-trip) — closes the loop on the brief's own stated goal: a teacher should be able to *quickly understand* what was answered, where, and what's missing, and now they can hand that summary to someone else without opening the app.

## Assumptions & limitations

- **No grading rubric is uploaded.** The brief only asks for two files (question paper + answer sheet), so grading is zero-shot: the model grades using its own subject knowledge, not a supplied answer key. This is disclosed, not hidden — scores should be read as AI best-effort, not ground truth.
- **Marks per question** are taken from the paper when explicitly printed (e.g. `[5]`, `(2 marks)`); otherwise a default of 5 is used.
- **Bounding-box precision** is at the answer-block level (a paragraph/diagram), not pixel-perfect — this is a real ceiling of current vision-LLM grounding, not a bug.
- **Handwriting OCR** is best-effort; the model is instructed never to invent content for illegible handwriting, which means very poor handwriting may show as a short/partial transcription rather than a guess.
- **"Choose N of M" style question papers** aren't specially handled — a genuinely-skipped-by-choice question will show as "unanswered" like any other skipped question.
- **No auth, no database** — per the assignment's constraints. Everything lives in browser/React state for the session; nothing persists across a refresh.
- **Free-tier request quota.** Each submission costs 3 Gemini calls (question extraction, answer extraction, grading), and the free tier caps at a limited number of requests per day. A `429` on the live demo means that daily cap was hit — it's an API quota limit, not an application bug.

## Tech stack

- Next.js (App Router) + Tailwind CSS
- `pdfjs-dist` — client-side PDF/image rasterization (keeps the server stateless)
- Google Gemini API — vision extraction + grading
- Vitest — unit tests on the deterministic logic + a mocked contract test on the API route

## Running locally

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000.

## Testing

```bash
npm test
```

Covers: label normalization, box sanitization, deterministic label-matching, score-badge tone logic, and the `/api/process` route contract (success, validation errors, upstream-failure handling) against a mocked AI layer.

## Deployment

Deploy to Vercel (zero-config for Next.js):

```bash
npx vercel
```

Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) as an environment variable in the Vercel project settings — never commit it.

## Project structure

```
app/
  page.js               state machine: upload -> loading -> mapping -> error
  api/process/route.js  the one backend endpoint, orchestrates the 3-stage pipeline
components/              one component per Figma screen/section
lib/
  gemini.js              server-only: prompts, schemas, the 3 AI functions
  pdf.js                 client-only: File -> page images
  matching.js            deterministic label normalization, box safety, pairing
tests/                   Vitest unit + route contract tests
```
