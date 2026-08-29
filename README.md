<div align="center">
  <img src="public/vedai_logo.png" alt="VedaAI logo" width="88" height="88" />

  # AI Assessment Extraction & Answer Mapping

  A web application that extracts questions and handwritten answers from scanned documents, maps them together with AI, and grades them automatically.

  Built for the **VedaAI** Full-Stack Developer Intern (AI-Focused) hiring assignment.
</div>

---

## Live Project

| | |
|---|---|
| 🔗 **Live Demo (Vercel)** | [https://veda-ai-livid.vercel.app](https://veda-ai-livid.vercel.app) |
| 🎥 **Video Walkthrough** | [Google Drive Video Demo](https://drive.google.com/file/d/13aTsVJRNKzgQgpkTybuUaKvEW_t9dm-j/view?usp=sharing) |
| 💻 **Source Code** | [https://github.com/TechWithAkash/veda-ai](https://github.com/TechWithAkash/veda-ai) |

---

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [How It Works](#how-it-works)
- [AI Model Used](#ai-model-used)
- [Beyond the Brief](#beyond-the-brief)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Deployment](#deployment)
- [Assumptions & Limitations](#assumptions--limitations)

---

## Overview

A teacher's grading workflow today involves manually cross-referencing a printed question paper against a student's handwritten responses, one page at a time. This application automates that process end to end:

1. Upload a question paper and an answer sheet (PDF or images).
2. The app extracts every question and every answer using Google Gemini's multimodal vision capabilities.
3. Answers are mapped to their questions using a hybrid deterministic + AI matching strategy.
4. Each answer is graded with a score and short, specific feedback.
5. Selecting any question highlights the precise region of the answer sheet it was found on — including answers that span multiple pages, answers out of numerical order, unanswered questions, and stray answers that don't match any printed question.

No authentication and no database are used; all state lives in the browser for the duration of the session, per the assignment's constraints.

## Core Features

| Capability | Behavior |
|---|---|
| **Ordered question extraction** | Questions are returned in the exact order they're printed, with labelled sub-parts (e.g. `11(a)`, `11(b)`) split into separate, individually gradable entries. |
| **Answer extraction & localization** | Every handwritten answer block is transcribed and given a bounding box on its source page. |
| **Hybrid question–answer mapping** | Answers are paired to questions deterministically by written label first; only unlabeled or ambiguous answers fall back to AI content matching. |
| **Exact-region highlighting** | Clicking a question draws a highlight box directly on the answer sheet at the location the answer was found. |
| **Multi-page answers** | An answer that continues onto a following page is treated as one answer with multiple highlighted regions. |
| **Out-of-order & edge-case handling** | Answers written out of sequence, questions left unanswered, and answers that don't match any question are all explicitly surfaced rather than silently dropped. |
| **AI grading & feedback** | Each answer receives a score out of its question's marks, a correctness verdict, and 1–2 sentences of specific feedback. |

## How It Works

The backend is a single API route (`app/api/process/route.js`) that orchestrates three sequential, independently testable stages:

```mermaid
flowchart TD
    A[Upload Question Paper<br/>+ Answer Sheet] --> B[Extract Questions]
    A --> C[Extract Answer Blocks]
    B --> D{Match Answers<br/>to Questions}
    C --> D
    D -->|Matched by label| E[Grade Each Answer]
    D -->|Matched by AI content| E
    E --> F[Display Results<br/>Click a Question → Highlight Answer]
```

1. **`extractQuestions`** — reads the question paper images and returns every question in printed order, with sub-parts split into separate entries.
2. **`extractAnswerBlocks`** — reads the answer sheet images and returns every handwritten answer block, each with a transcription and a bounding box.
3. **`mapAndGrade`** — pairs questions to answers and grades each pairing.

Step 3 is deliberately hybrid rather than a single AI call:

- A **deterministic pass** (`lib/matching.js`) first pairs any answer to its question by matching the student's written label, normalizing variants like `"11 (a)"`, `"11a"`, and `"11 a"` into the same key — no model call needed for this case.
- Only the leftover, unlabeled, or ambiguous answers are handed to the model to match by content.
- Grading (score + feedback) always goes through the model, since no answer key is provided.

Every AI response is schema-validated and sanitized in code before it reaches UI state — `sanitizeBox` in `lib/matching.js` clamps and validates bounding boxes, so a malformed or out-of-range box degrades gracefully to a text-only answer instead of breaking the overlay.

## AI Model Used

**Google Gemini** (`gemini-3.6-flash` by default, overridable via `GEMINI_MODEL`), chosen because it is:

- Free-tier, with a usable request quota for a project of this scope.
- Natively multimodal — reads page images directly, no separate OCR step.
- Capable of structured JSON output via a response schema, removing the need for brittle prompt-based parsing.
- One of the few free-tier vision APIs with documented bounding-box grounding, which the exact-region-highlighting requirement depends on.

## Beyond the Brief

Three additions aimed at what a real teacher — and a real AI-focused engineering review — would actually value:

- **"Review suggested" flags on uncertain gradings.** With no rubric provided, every score is inherently AI best-effort; presenting all of them with equal confidence would be misleading. The grading prompt is calibrated to flag a specific grading (not every grading) when handwriting was hard to read, the question is open-ended enough that graders could reasonably disagree, or the match itself was a content-based guess rather than a labelled one. This applies the same hybrid AI + rule-based judgment the role is built around to AI *reliability* itself, not just extraction.
- **Keyboard navigation** — `↑` / `↓` moves between questions, with visual selection, scroll position, and DOM focus kept in sync. A small addition, but one a teacher grading dozens of papers would use constantly.
- **One-click grading summary** — printable or savable straight to PDF via the browser's native print dialog, with no export library and no server round-trip. This closes the loop on the brief's own goal: a teacher should be able to quickly understand what was answered, where, and what's missing, and now they can hand that summary to someone else without opening the app.

## Tech Stack

- **Next.js** (App Router) + **Tailwind CSS**
- **`pdfjs-dist`** — client-side PDF/image rasterization, keeping the server stateless
- **Google Gemini API** — vision-based extraction and grading
- **Vitest** — unit tests on deterministic logic plus a mocked contract test on the API route

## Project Structure

```
vedai/
├── app/
│   ├── api/
│   │   └── process/
│   │       └── route.js          # POST /api/process — the single backend endpoint
│   ├── favicon.ico
│   ├── globals.css               # Tailwind v4 theme tokens, fonts, print stylesheet
│   ├── layout.js                 # Root HTML shell, font loading, page metadata
│   └── page.js                   # Root state machine: upload → loading → mapping → error
│
├── components/
│   ├── UploadScreen.jsx          # Question paper + answer sheet dropzones, file validation
│   ├── LoadingScreen.jsx         # AI processing / extraction progress state
│   ├── MappingScreen.jsx         # Two-pane layout: question list + answer sheet viewer
│   ├── QuestionList.jsx          # Extracted questions, scores, AI feedback, keyboard nav
│   ├── AnswerSheetViewer.jsx     # Renders answer sheet pages with highlight overlays
│   ├── ScoreBadge.jsx            # Color-coded score pill (full / partial / low / unanswered)
│   ├── SummaryReport.jsx         # Print-only grading summary (browser print → PDF)
│   ├── Sidebar.jsx               # Collapsible left navigation rail
│   ├── Topbar.jsx                # Header bar, responsive for desktop and mobile
│   ├── PlatformViews.jsx         # Placeholder views for the non-Exams nav items
│   └── icons.jsx                 # Centralized icon set (lucide-react + custom SVGs)
│
├── lib/
│   ├── gemini.js                 # Server-only: Gemini prompts, schemas, the 3 AI functions
│   ├── matching.js               # Pure functions: label normalization, box sanitization, pairing
│   └── pdf.js                    # Client-only: converts uploaded files into page images
│
├── tests/
│   ├── matching.test.js          # Unit tests for lib/matching.js
│   └── route.test.js             # Contract tests for /api/process (mocked AI layer)
│
├── public/                       # Static assets (logo, avatars, icons)
├── .env.example                  # Documents required environment variables
├── jsconfig.json                 # Enables the "@/*" import alias
└── README.md
```

**Where to start reading:** `app/page.js` for the overall flow, `app/api/process/route.js` for how the three AI stages are orchestrated, and `lib/matching.js` for the deterministic logic that keeps the AI honest.

## Getting Started

```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Your Google Gemini API key. Get a free one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). |
| `GEMINI_MODEL` | No | Overrides the default model (`gemini-3.6-flash`). |

## Testing

```bash
npm test
```

Covers label normalization, bounding-box sanitization, deterministic label-matching, score-badge tone logic, and the `/api/process` route contract (success, validation errors, upstream-failure handling) against a mocked AI layer.

## Deployment

Deploy to Vercel (zero-config for Next.js):

```bash
npx vercel
```

Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) as an environment variable in the Vercel project settings. Never commit API keys to the repository.

## Assumptions & Limitations

- **No grading rubric is uploaded.** The brief only asks for two files (question paper and answer sheet), so grading is zero-shot: the model grades using its own subject-matter knowledge, not a supplied answer key. This is disclosed, not hidden — scores should be read as AI best-effort, not ground truth.
- **Marks per question** are taken from the paper when explicitly printed (e.g. `[5]`, `(2 marks)`); otherwise a default of 5 is used.
- **Bounding-box precision** is at the answer-block level (a paragraph or diagram), not pixel-perfect — this is a real ceiling of current vision-LLM grounding, not a bug.
- **Handwriting OCR is best-effort.** The model is instructed never to invent content for illegible handwriting, so very poor handwriting may produce a short or partial transcription rather than a guess.
- **"Choose N of M" style question papers** are not specially handled — a question genuinely skipped by choice will show as "unanswered" like any other skipped question.
- **No authentication, no database**, per the assignment's constraints. All state lives in browser memory for the session; nothing persists across a page refresh.
- **Free-tier request quota.** Each submission costs 3 Gemini calls (question extraction, answer extraction, grading), and the free tier caps at a limited number of requests per day. A `429` response on the live demo means that daily cap was reached — it is an API quota limit, not an application bug.
