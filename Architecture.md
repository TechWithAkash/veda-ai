# Architecture & Implementation Plan
### AI Assessment Extraction & Answer Mapping — VedaAI Hiring Assignment

**Status:** Planning approved for reference · implementation not yet started
**Author:** Akash Vishwakarma
**Last updated:** 2026-08-26

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Assignment Requirements](#2-assignment-requirements)
3. [Hidden Evaluation Signals](#3-hidden-evaluation-signals)
4. [Baseline vs. Exceptional Submission](#4-baseline-vs-exceptional-submission)
5. [Priority Matrix](#5-priority-matrix)
6. [Architecture](#6-architecture)
7. [Technology Decisions](#7-technology-decisions)
8. [Data Model](#8-data-model)
9. [Data Flow](#9-data-flow)
10. [Frontend Architecture](#10-frontend-architecture)
11. [Backend Architecture](#11-backend-architecture)
12. [UX Strategy](#12-ux-strategy)
13. [Edge Cases](#13-edge-cases)
14. [Security](#14-security)
15. [Performance](#15-performance)
16. [Testing Strategy](#16-testing-strategy)
17. [Project Structure](#17-project-structure)
18. [Differentiation Strategy](#18-differentiation-strategy)
19. [Implementation Roadmap](#19-implementation-roadmap)
20. [Definition of Done](#20-definition-of-done)
21. [Risks](#21-risks)
22. [Self-Critique](#22-self-critique)
23. [Final Recommended Architecture](#23-final-recommended-architecture)
24. [Open Decisions](#24-open-decisions)

---

## 1. Executive Summary

The assignment is a compressed simulation of the actual job it's hiring for: multimodal document understanding (print + handwriting OCR), spatial grounding (bounding-box highlighting), hybrid AI + deterministic logic, and honest handling of an inherently fuzzy grading task (no answer key is ever provided). With 50+ submissions being evaluated, the differentiator is not more features — it's whether the AI-facing plumbing is engineered defensively (validated contracts, deterministic normalization, graceful degradation) rather than optimistically ("hope the model returns clean JSON").

**Recommended stack:** Next.js App Router + Tailwind (already scaffolded) + Google Gemini (free tier, native vision + structured JSON + bounding-box grounding) + client-side PDF rasterization + Vercel deployment.

Two decisions need explicit sign-off before implementation starts (see [§24](#24-open-decisions)) — everything else in this document is the default plan.

---

## 2. Assignment Requirements

| # | Requirement | Priority | Expected behavior | Verification |
|---|---|---|---|---|
| 1 | Upload question paper + 1 answer sheet (PDF/images) | P0 | Two independent dropzones, size/type validated | Manual upload of both file types |
| 2 | Show processing progress | P0 | Non-static loading state | Visual check during a real run |
| 3 | Extract every question, correct printed order | P0 | Order matches printed order | Compare extracted list vs. source PDF |
| 4 | Sub-parts as separate entries, numbering preserved | P0 | `11(a)` / `11(b)` → 2 entries | Fixture with a lettered sub-part |
| 5 | Out-of-order answers handled | P0 | Mapping by label/content, not position | Fixture where student answers Q3 before Q1 |
| 6 | Unanswered questions handled | P0 | Distinct "not attempted" state | Fixture with a skipped question |
| 7 | Answers matching no question handled | P0 | Surfaced, not dropped | Fixture with a stray answer |
| 8 | Exact-region highlighting | P0 | Bounding box synced to selection | Click each question, inspect box placement |
| 9 | Multi-page answers | P0/P1 | Regions array, page-jump | Fixture answer spanning 2 pages |
| 10 | Grading + AI feedback | P1 (de facto expected — see §3) | Score badge + feedback text | Compare against Figma mock |
| 11 | Follow Figma closely | P0 | Structural/visual match | Side-by-side comparison |
| 12 | No auth / no DB / in-memory only | P0 constraint | Nothing persists | Code review — absence, not presence |
| 13 | Any stack; free-tier AI; Next.js recommended | Freedom, default to Next.js | — | — |
| 14 | Live deployed URL | P0 | Works cold, no local dependency | Incognito test of the deployed link |
| 15 | GitHub repo + written approach + model used + assumptions | P0 (submission artifact) | Complete, honest | README review |

### Ambiguities & resolutions

| Ambiguity | Resolution | Reasoning |
|---|---|---|
| "One answer sheet" — single file or multiple page images? | Support both: a single PDF, or multiple image files treated as ordered pages | "PDF or images" wording already implies multi-image support per slot |
| No grading rubric / answer key provided | AI grades from its own subject knowledge (zero-shot); no rubric-upload feature | Brief explicitly says "as per your chosen approach"; adding a 3rd upload would be scope creep beyond the Figma's 2-slot design |
| Marks per question not always printed | Extract marks if explicitly printed; otherwise apply a documented default | Disclosed assumption beats silent invention |
| "Exact region" precision | Aim for tight paragraph/answer-block boxes, not pixel-perfect edges | Vision-LLM bounding boxes have an inherent precision ceiling — document it, design UI to tolerate it |
| "Answer matching no question" — bad content vs. bad label | Treat both uniformly as unmatched, surfaced in one UI section | Same handling either way — the ambiguity doesn't change implementation |
| Deployment platform | Vercel | Zero-config with Next.js, matches "Next.js is recommended" |

---

## 3. Hidden Evaluation Signals

The job description (RAG, AI orchestration, hybrid AI + rule-based logic, debugging, production infra) reveals what this exercise actually tests:

- **Multimodal integration**, not "call an LLM for text."
- **Spatial grounding as an engineering problem**, not a UI feature — the bolded "exact region" language and the explicit "Correct highlighting of answers" evaluation bullet make this the single highest-leverage thing to get right.
- **Hybrid AI + rule-based logic** (named verbatim in the JD) — deterministic code should do what code can guarantee (number-format normalization, box sanity checks); the model should only be trusted for what only a model can do (reading handwriting, judging correctness).
- **No answer key is ever given** — deliberate. It makes "grading accuracy" unfalsifiable, suggesting evaluators grade *process and disclosed assumptions*, not exact scores. Effort should favor rigor on the objectively-checkable parts (extraction order, mapping correctness, box placement) and honesty on the subjective part (grading).
- **Product judgment** — the Figma's investment in empty/loading/filled states signals that state-handling maturity is being watched, not just the happy path.

---

## 4. Baseline vs. Exceptional Submission

**Baseline** (likely majority of 50 candidates): one giant prompt to an LLM, best-effort JSON parsing, no real bounding-box grounding (or a crude keyword-search fake), no unanswered/unmatched/multi-page handling beyond what falls out naturally, a generic dashboard UI, a thin README, and a deployment that may not survive a cold visit if env vars aren't configured correctly.

**Exceptional**, ranked by leverage:

1. Bounding boxes treated as a validated pipeline stage — clamped, sanitized, with a graceful text-only fallback when a box is unusable, instead of a silently broken overlay.
2. The three conceptual stages are separate, inspectable functions in code — traceable and defensible in an interview.
3. Deterministic post-processing wraps every probabilistic call (label normalization, box clamping, defensive JSON validation) rather than hoping the model behaves.
4. All four UX states (empty/loading/success/error) are actually designed.
5. Pixel-faithful execution against someone else's spec — a direct "not a beginner" signal from the JD.
6. An honest, specific README naming exact limitations instead of overselling.
7. A handful of targeted tests on the risky deterministic logic — proof, not padding.

**What NOT to build:** auth, DB/persistence, multi-student/batch grading, teacher-uploaded rubric, manual box-correction UI, a generic design system, Redux/Zustand, Docker/CI. All either explicitly forbidden or scope creep against the 2-input, 2-day-window brief.

---

## 5. Priority Matrix

**P0 — Mandatory**
Upload UI with validation/progress · order-preserving question extraction with sub-part splitting · answer extraction with per-block bounding boxes · deterministic-first mapping (label match) with AI semantic fallback · exact-region highlight overlay synced to selection · unanswered/unmatched/out-of-order/multi-page all visibly handled · live deployment · GitHub repo · README (approach, model, assumptions).

**P1 — High impact**
Grading + AI feedback + score badges · pixel-level Figma fidelity (sidebar/topbar/badges/mobile tabs) · schema-validated AI responses at every call boundary · deterministic normalization/clamping module, unit-tested · distinct error state with retry.

**P2 — Differentiating**
Cycling loading-stage copy · short architecture note for a technical reviewer · automated tests on pure logic · graceful degradation on missing/degenerate boxes.

**P3 — Optional (only after P0–P2 are solid)**
Viewer zoom/pan polish · keyboard nav across the question list · auto-deskew/rotate preprocessing.

**DON'T BUILD**
Auth, DB, persistence, multi-user, teacher rubric upload, batch grading, manual box-correction editor, generic component library, Docker/CI/k8s.

---

## 6. Architecture

A single Next.js app. The browser does file intake + PDF/image rasterization (keeps the server stateless and portable). One Route Handler (`/api/process`) is the entire backend, internally running a 3-stage AI pipeline against Gemini. No database, no queue, no auth layer — deliberately thin, since the constraints (no auth/DB) make more infrastructure a liability here, not a virtue.

```mermaid
flowchart TD
    A[Teacher selects files] --> B["Client: pdfjs rasterizes PDF/images to page images"]
    B --> C[POST /api/process]
    C --> D["extractQuestions (Gemini vision)"]
    C --> E["extractAnswerBlocks (Gemini vision, per-block bbox)"]
    D --> F["mergeAnswerBlocks (deterministic, multi-page stitching)"]
    E --> F
    F --> G["mapAndGrade (Gemini text, label + content matching, scoring)"]
    G --> H["Response: results + unmatchedAnswers"]
    H --> I[Client state: mapping screen]
    I --> J[Teacher selects a question] --> K["Resolve regions client-side (no network)"] --> L[Draw highlight overlay]
```

`extractQuestions` and `extractAnswerBlocks` run in parallel (`Promise.all`) — they're genuinely independent. `mapAndGrade` has a real dependency on both, so sequencing it after them is correct, not accidental serialization.

---

## 7. Technology Decisions

| Decision | Reason | Benefit | Trade-off |
|---|---|---|---|
| Next.js App Router (keep scaffold) | Brief recommends it; Route Handlers cleanly hide the API key server-side; zero-config Vercel deploy | Fast path to a working, secure deployment | None significant for this scope |
| Google Gemini (2.0-Flash class) | Genuine free tier; native multimodal input; structured JSON output; **documented bounding-box grounding** — the hardest requirement in the brief | Solves OCR + highlighting in one provider | Bounding-box accuracy is still a maturing capability — needs defensive clamping |
| Client-side PDF rasterization (`pdfjs-dist`) over server-side rendering | Serverless functions have flaky native-canvas support; keeps server stateless; enables downscaling before upload | Portable to any host, controls payload/token cost | Adds a client dependency; must be dynamically imported |
| Tailwind v4 (already configured) | Matches the flat, utility-driven Figma design; no component library needed for a 3-screen app | Fast, no extra abstraction | None |
| **TypeScript + zod for AI contracts** *(proposed)* | Riskiest bugs are shape-mismatches in untrusted AI JSON | Directly serves the top graded criteria (extraction/mapping accuracy) | Migration cost near deadline — **needs sign-off**, plain JS + hand-written guards is a legitimate fallback |
| Vitest for unit tests | Lightweight, fast, no heavy Jest config in App Router | Cheap, high-signal coverage on pure logic | N/A |
| Vercel for deployment | Zero-config with Next.js, generous free tier | Matches "Next.js is recommended" | None |

**Rejected alternatives:** OpenAI GPT-4o-mini (good OCR, no reliable native bbox grounding); Tesseract (too weak on handwriting — the actual content of the task); Claude vision (similar bbox gap, less generous free tier for a 3-call-per-submission pipeline).

---

## 8. Data Model

All in-memory, client-held React state; the server is stateless request/response only.

```
PageImage     { dataUrl, width, height }

Question      { id, number, subpart|null, text, maxMarks|null }

AnswerRegion  { page, box: [ymin, xmin, ymax, xmax] }   // 0-1000 normalized

Answer        { id, labelNumber|null, labelSubpart|null, text, regions: AnswerRegion[] }

MappingResult { question, answer|null, score, maxMarks, correctness, feedback }

ProcessResponse {
  results: MappingResult[]
  unmatchedAnswers: Answer[]
  pageCounts: { questionPages, answerPages }
}

Selection (UI-only) = { kind: "question", id } | { kind: "unmatched", id } | null
```

Intentionally denormalized — `results` is already exactly the shape the UI renders, so there's no client-side joining logic to get wrong.

---

## 9. Data Flow

Covered in [§6](#6-architecture). The one additional flow worth naming: **selection → highlight** is 100% client-side after the initial fetch (no network round-trip per click) — this is what makes the core interaction feel instant, directly serving the "overall product experience" evaluation criterion.

---

## 10. Frontend Architecture

Single route (`/`); one top-level `useState` machine in `app/page.js` (`upload → loading → mapping | error`) — not a state-management library, since 4 states don't justify one. Components split by Figma-screen boundary: `UploadScreen`, `LoadingScreen`, `MappingScreen` (splitting further into `QuestionList` and `AnswerSheetViewer`, since both are read by the shared highlight-sync logic living in `MappingScreen`). Browser-only concerns (`pdfjs`, canvas, FileReader) are isolated in `lib/pdf.js` behind two functions, so components never touch browser APIs directly — this is also what makes the deterministic parts testable without a DOM. Mobile uses CSS-driven show/hide on the same component tree (matching the Figma phone frames being the same content, different chrome) rather than a parallel mobile component tree.

---

## 11. Backend Architecture

One Route Handler is the entire backend — deliberately, since there's exactly one operation ("process a submission"), not a CRUD resource. Adding controller/service/repository layers here would be over-engineering. `route.js` owns HTTP concerns (validation, status codes, error envelope, never leaking the API key or raw provider errors). `lib/gemini.js` owns all provider-specific detail behind pure-ish async functions (`extractQuestions`, `extractAnswerBlocks`, `mapAndGrade`). `lib/matching.js` (new — see [§22](#22-self-critique)) owns deterministic normalization/clamping with zero network dependency, so it's independently unit-testable.

---

## 12. UX Strategy

Walking the actual state machine:

- **Empty** — Figma's empty dropzones, disabled CTA with a hint of what's missing.
- **Partial** — each dropzone fills independently; CTA stays disabled until both are present.
- **Invalid input** — inline error on the specific dropzone, not a disorienting top-of-page toast.
- **Loading** — elevating Figma's static sparkle with a cycling stage label, since a 15–40s multi-call pipeline needs more reassurance than a static screen.
- **Success** — selecting a question must feel instant: auto page-jump, box draws immediately, feedback shows in the same click, no secondary load step.
- **Structural sub-states within success** — unanswered = grey badge + plain copy, no dead click; unmatched = visually distinct dashed section, reframing an AI limitation as a caught-your-attention feature.
- **Hard failure** — human-readable message, one clear retry action, ideally reusing already-rasterized images rather than forcing re-upload.

Accessibility is treated as real, not decorative: interactive buttons with visible focus rings, labeled file inputs, and score never signaled by color alone (badges always show the number).

---

## 13. Edge Cases

| Problem | Impact | Handling |
|---|---|---|
| Skewed/rotated scan | Degraded OCR + misplaced box | Clamp/validate boxes; fall back to text-only display when a box is out-of-range or degenerate |
| Malformed AI JSON | Crash / blank screen | Schema-validate at the `lib/gemini.js` boundary; typed, user-safe error on failure |
| Model invents illegible handwriting | False grading | Prompt forbids invention; disclosed as a named limitation |
| Duplicate question-label claims from two answer blocks | Ambiguous mapping | Mapping constrains 1 answer → ≤1 question; code-level dedup pushes the loser into `unmatchedAnswers` |
| "Choose 3 of 5" style question papers | False "unanswered" flags | Out of scope for choice-logic; disclosed as a limitation |
| Very large/high-DPI PDF | Slow requests, serverless timeout | Client-side downscale before upload; hard size/count ceiling with a clear inline error |
| Refresh/navigate away mid-processing | In-memory state lost | By design (no persistence required); mitigated by a single-request pipeline (no multi-step recovery needed) |
| Double-click "Start Mapping" | Duplicate concurrent requests, wasted quota | Disable CTA on click; state machine blocks re-entry while `stage !== "upload"` |
| Zero questions extracted (wrong file in wrong slot) | Confusing blank screen | Distinct empty-result state with a specific hint |
| AI provider rate-limiting (429) | Intermittent failure under repeated testing | Specific "AI service is busy, retry" message, distinguished from other failures |

---

## 14. Security

API key lives only in a server-side env var, read only inside `lib/gemini.js` — never a `NEXT_PUBLIC_` var, never imported by a client component. `/api/process` is unauthenticated by design (per constraints), which technically makes a public deployment an open proxy to metered AI quota — realistic mitigation is payload-size caps plus an honest README note that this is a demo endpoint, not hardened for public production traffic. Server-side (not just client-side) validation of file type/size, since a direct request can bypass client checks. No logging of uploaded image bytes or extracted content, given this could contain a real student's handwriting. Explicitly not doing: CSRF protection (no session to forge), full auth/z, security-header hardening — naming these as consciously skipped is itself the signal.

---

## 15. Performance

Client-side rasterization capped at a max render dimension to avoid blocking the main thread on large scans. The two independent extraction calls parallelized; mapping correctly sequenced after both. Image payload size controlled via downscaling before base64 encoding. `pdfjs-dist` dynamically imported so it doesn't bloat the initial upload-screen bundle. Explicitly not doing: response caching, pagination, an image CDN pipeline — none apply to a single-session, non-persisted, one-exam-sized dataset.

---

## 16. Testing Strategy

**Unit (Vitest):** `mergeAnswerBlocks` (page-stitching, ordering); label-normalization function (new); box-clamp/sanitize helper; score-badge tone classification; selection → active-region resolution.

**Integration:** one test hitting `route.js`'s POST handler with a mocked `lib/gemini.js` (no real API key needed in CI) — success contract, 400 on bad input, 5xx mapping on upstream failure.

**E2E:** one Playwright smoke test (upload fixtures → mapping screen → click question → highlight renders) *if time allows*; otherwise substituted by a documented manual QA checklist.

**Manual QA checklist:**
- PDF-only / images-only / oversized-rejected / remove-and-reselect uploads
- Fixture sheet with: an out-of-order answer, a deliberately unanswered question, a stray unmatched answer, a 2-page-spanning answer, an `11(a)/11(b)` pair
- Mobile viewport tab behavior
- Killed-network mid-request check
- Cold incognito run against the actual deployed URL

Not chasing 100% coverage or snapshot tests of static markup.

---

## 17. Project Structure

```
app/
  layout.js, page.js, globals.css
  api/process/route.js        # HTTP concerns only; orchestrates the pipeline
components/
  Sidebar.jsx, Topbar.jsx      # Figma-fidelity chrome
  UploadScreen.jsx, LoadingScreen.jsx
  MappingScreen.jsx            # owns selection + layout + mobile tabs
  QuestionList.jsx, AnswerSheetViewer.jsx
  ScoreBadge.jsx, icons.jsx
lib/
  gemini.js                    # server-only: prompts, schemas, 3 AI functions
  pdf.js                       # client-only: File -> page images
  matching.js                  # NEW: deterministic normalization + box-clamp
tests/
  matching.test.js, route.test.js
README.md, .env.example
```

The one structural change vs. the earlier draft: extracting `lib/matching.js` so the riskiest logic is independently testable and isn't buried inside prompt text (see [§22](#22-self-critique)).

---

## 18. Differentiation Strategy

| Improvement | Impact | Effort | Risk | Recommendation |
|---|---:|---:|---:|---|
| Deterministic normalization + box-clamp module, unit-tested | High | Low | Low | Do it |
| Grading + AI feedback matching Figma | High | Med | Low | Do it |
| Pixel-faithful Figma implementation | High | Med | Low | Do it |
| Schema-validated AI responses at every boundary | High | Low | Low | Do it |
| Honest, specific README | High | Low | None | Do it |
| Distinct unmatched/unanswered visual treatment | Med | Low | Low | Do it |
| Cycling pipeline-stage loading copy | Med | Low | Low | Do it |
| TypeScript + zod migration | Med | Med | Med (time) | Confirm before starting |
| Playwright E2E smoke test | Med | Med | Med (flakiness under pressure) | Only if core is done early |
| Basic IP rate limiting | Low-Med | Low | Low | Nice-to-have, disclose honestly |
| Manual box-correction UI | Med | High | High | Don't build — future work |
| Teacher-uploaded rubric | Med | High | High | Don't build — future work |

---

## 19. Implementation Roadmap

| Phase | Objective | Key work | Definition of done |
|---|---|---|---|
| **A. Foundation & Contracts** | Lock data shapes before anything depends on them | `lib/matching.js` + tests; JS vs. TS decision | Pure logic proven correct in isolation |
| **B. AI Pipeline** | Correct backend before spending real quota | `lib/gemini.js`, `route.js`, mocked `route.test.js`; one early real smoke run | Route returns the exact contract shape on a real sample, with sane errors on bad input |
| **C. Upload & Rasterization** | Files reliably become page images | `lib/pdf.js`, `UploadScreen.jsx`, wiring through `loading` | Real PDFs/images of varying sizes/orientations rasterize and POST successfully |
| **D. Mapping Screen & Highlight Sync** | The actual differentiator | `QuestionList.jsx`, `AnswerSheetViewer.jsx`, `MappingScreen.jsx`, `ScoreBadge.jsx` | Clicking any question (answered/unanswered/multi-page/unmatched-adjacent) produces the right visible state |
| **E. Chrome, Responsive, Accessibility** | Figma fidelity + easily-skipped details | `Sidebar.jsx`, `Topbar.jsx`, `icons.jsx`, mobile tabs, focus states, error screen | Matches Figma at desktop + mobile; keyboard-only pass works |
| **F. Hardening** | Run edge cases against the real build | Fix what breaks; add tests the fixes need | Manual QA checklist passes in full |
| **G. Deployment & Packaging** | Bulletproof for a stranger | Vercel + env vars, cold smoke test, README, `.env.example` | Incognito run of the deployed URL works with zero prior local state |

Ordered so stopping after any phase still yields a submittable app.

---

## 20. Definition of Done

- All P0 + P1 implemented and verified on a real (not just happy-path) sample
- 3-stage pipeline cleanly separated and independently testable
- Every AI response schema-validated before touching UI state
- All four UX states designed; mobile tab behavior works
- API key never leaves the server; `.env.example` present, no secrets committed
- Deployed URL works cold in incognito
- README states the model used, the 3-stage approach, and named assumptions/limitations
- GitHub repo matches the live deployment, with a sensible commit history

---

## 21. Risks

- **Time risk** — 2-day window vs. a non-trivial multimodal pipeline → mitigated by a stop-anywhere-safe roadmap ordering.
- **Model reliability risk** — bbox grounding is the least mature capability relied on → mitigated by clamping/graceful degradation.
- **Free-tier quota risk** — iterative dev testing burns the same quota as the demo → mitigated by mocking `lib/gemini.js` during most of Phase B/dev.
- **Stack-change risk** — TS adoption must be decided before Phase A, not mid-build.
- **Scope-creep risk** — Figma/JD both invite "keep building" → pre-committed against via the DON'T BUILD list.

---

## 22. Self-Critique

- **Possible over-engineering:** proposing TS+zod this close to deadline could itself be the thing the brief warns against. Justified because it's cheapest on a not-yet-built codebase and directly serves the two most-weighted graded criteria — but this is a call to confirm, not a silent default.
- **Found under-engineering in the earlier draft:** label normalization (`11(a)` vs `11 a` vs `11a`) was only asked of the model via prompt text, not guaranteed by code — backwards for "hybrid AI + rule-based logic." Fixed by extracting `lib/matching.js` as a first-class, tested module in Phase A.
- **Found a second gap:** the earlier draft's `JSON.parse` had no shape validation (a `box` with 3 elements, a `score` as a string) — a real risk given handwriting-quality variance, not hypothetical. Fixed by making schema validation mandatory in the Definition of Done.
- **State-machine risk:** flat `useState` is fine at 4 states, but the "retry after error" transition (reuse rasterized files vs. force re-upload) is exactly where stale-closure bugs hide. `useReducer` is the contained fallback if more transitions appear.
- **Testing honesty check:** claiming rigor while shipping zero integration proof would be worse than not claiming it — mitigated by making the mocked-route contract test P0, not optional.
- **Design-fidelity risk:** chasing pixel-perfection could consume disproportionate time relative to its actual grading weight. Roadmap sequences it after functional correctness.
- **An assumption that might be wrong:** that the evaluator wants the "no rubric" grading limitation stated honestly rather than papered over with false confidence. The JD's "evaluated on output, not intent" language supports this reading, but it's a bet, not a certainty.
- **Cut order under real pressure:** P3 items → Playwright E2E → TS migration (revert to JS+guards is a legitimate fallback) → mobile keyboard-nav polish. Never cut: the normalization/clamp module and the mocked-route test — cheapest insurance against the two explicitly-graded accuracy criteria failing silently.

---

## 23. Final Recommended Architecture

Next.js App Router, single route, one Route Handler as the entire backend. Client-side rasterization (`pdfjs-dist`) → base64 page images → one POST. Three-stage pipeline in `lib/gemini.js` (Gemini 2.0-Flash-class: multimodal + structured JSON + bbox grounding), each stage schema-validated at the boundary. New `lib/matching.js` for deterministic normalization/clamping, unit-tested. One `useState` machine in `page.js`; components mirror the Figma screens 1:1; CSS-driven responsive/mobile-tab behavior; no external state library. No auth/DB/persistence — enforced, not missing. Vercel deployment, server-only API key, realistic security bar. Vitest on all pure logic + one mocked-route contract test as the non-negotiable minimum.

---

## 24. Open Decisions

These need an explicit choice before Phase A starts:

1. **JS vs. TypeScript + zod** for the AI contracts. *(Recommended: TS + zod, but it's a real time trade-off.)*
2. **Confirm the no-rubric, AI-judges-from-general-knowledge grading approach** as the intended reading of "as per your chosen approach." *(Recommended reading; will be documented as an assumption either way.)*
3. **Disposition of the pre-existing draft files** (`lib/gemini.js`, `lib/pdf.js`, `app/api/process/route.js`, written before this plan existed) — keep as a Phase A/B starting skeleton and harden per §22, or discard and rebuild clean.
