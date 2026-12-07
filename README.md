# IELTS Master BD

> **A high-fidelity Computer-Delivered IELTS (CD-IELTS) simulator and AI-powered preparation platform tailored for Bangladeshi candidates.**

---

## 🌟 Key Features

1. **Authentic Inspera / CD-IELTS Interface:**
   - 1:1 replica of the official British Council & IDP exam screen.
   - Split-screen Reading layout with responsive pane controls.
   - Native right-click text highlighting & sticky notes engine.
   - Question palette (1–40) with answered status and review flags.
   - Official 60-minute countdown timer with "Hide Screen" functionality.

2. **Offline & Load-Shedding Resilience:**
   - Active exam state automatically persists to `localStorage` via Zustand `persist`.
   - Immune to browser crashes, internet drops, and power cuts during 60-minute mock tests.

3. **Instant AI Band Evaluation (Google Gemini):**
   - Writing Task 1 & Task 2 band score evaluation based on official IELTS 9-band descriptors (TR, CC, LR, GRA).
   - Sentence-by-sentence error analysis, Band 8+ vocabulary upgrades, and full model band 8.5 essays.
   - Speaking examiner simulator with microphone speech recognition and pronunciation scoring.

4. **Cambridge IELTS Companion Grader:**
   - Rapid answer-key input for Cambridge IELTS Books 15–19.
   - Instant raw score to IELTS band conversion with question-type weakness analysis.

5. **Bangladeshi Localization & Payments:**
   - Native bKash and Nagad payment workflow with manual TrxID verification.
   - Admin moderation panel for activating student subscriptions.

6. **Target University Band Matcher:**
   - Compares the candidate's current predicted band against admission cutoffs for top universities across Canada, Australia, Germany, UK, and USA.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript 5 (Strict)
- **Styling:** Tailwind CSS + Shadcn UI + Lucide React
- **State Management:** Zustand 5 (`zustand/middleware` with `persist`)
- **Database & Auth:** Supabase PostgreSQL (`@supabase/ssr`)
- **AI Assessment:** Google Gemini API (`@google/genai`)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ (tested on Node 20+)
- Supabase project account
- Google Gemini API key

### 2. Environment Variables
Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
# Optional: AI grading model (defaults to gemini-3.8-flash)
# GEMINI_GRADING_MODEL=gemini-3.8-flash
```

### 3. Database Setup
1. Execute [`schema.sql`](./schema.sql) in your Supabase SQL editor to create all required tables.
2. Seed the mock tests by running [`seed_mock_tests.sql`](./seed_mock_tests.sql) in the SQL editor, or `node scripts/seed-database.js` (needs `.env.local` with the service role key). See section 5.

### 4. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### 5. Writing and Updating Tests

The built-in mock tests live in [`content/tests/`](./content/tests), one JSON file per test (`id`, `title`, `testCategory`, `moduleType`, `isPremium`, `audioUrl`, `content`). After editing them:

```bash
npm run check:content   # check every test (needs Node 22.18 or newer)
npm run build:seed      # regenerate seed_mock_tests.sql from content/tests
```

Then run `seed_mock_tests.sql` in the Supabase SQL Editor (or `node scripts/seed-database.js` with `.env.local`). Rows are matched by id, so re-running it is safe.

**Reading and Listening.** Each section holds `questionGroups`: a question type, the questions, and optional shared parts (an options list, a `wordLimit`, a notes/form/table/flow-chart/summary `layout` with `{{n}}` gaps, or an image). Instructions such as "Choose NO MORE THAN TWO WORDS from the passage" are generated from the type and word limit. Each question can carry `evidence`: the exact words in the passage or script that give the answer, highlighted when students review their test. Listening sections also hold their `transcript`. The full format is documented in [`src/lib/types.ts`](./src/lib/types.ts); the admin uploader has a sample.

Answers live in the content, so leave `answer_key_json` empty for mock tests. It is only used for Cambridge Companion key-only uploads.

**Listening audio.** `npm run build:listening-audio -- content/tests/listening-mock-1.json` records the script with the macOS voices set in the file's `audioBuild` block, saves it under `public/audio/`, and writes each part's start time into the test. This is a draft recording; for the best practice material, replace the file with one read by voice actors from the same script and pauses, and update each part's `audioTimestampStart`. Audio hosted elsewhere must allow CORS so it can be downloaded in full before the test starts.

**Writing.** Task 1 charts are stored as data (`visual`: bar, line, pie or table), drawn by the exam page and given to the AI examiner as exact figures. Task 2 has an `essayType`.

**Speaking.** Part 1 has topic `frames`, Part 2 a `cueCard` and `roundingOff` questions, and Part 3 `themes` whose questions may have `followUps`. See [`src/lib/speaking-content.ts`](./src/lib/speaking-content.ts).

**Replacing a test.** To publish a new version of a Reading or Listening test that students have already taken, give it a new id and set `"retired": true` in the old test's `content`. Retired tests are hidden from the test list but kept, so old results still show the questions the student answered.

Every admin upload is checked as well (numbering, answer key, word limits, answers leaking into questions, answers and evidence present in the passage, passage length, distractors). Errors block the upload; warnings are shown in the admin panel.

---

## 📂 Project Structure

- `src/app/(exam-engine)/exam/[testId]/` — Dedicated test engines (Reading, Listening, Writing, Speaking, Results).
- `src/app/(dashboard)/` — Student dashboard, test catalogs, Cambridge grader, pricing, admin moderation.
- `src/components/exam/` — Inspera top header, bottom question palette, right-click highlighting system, Listening player.
- `src/components/exam/questions/` — Question types: drag-and-drop matching, completion layouts, choice questions.
- `src/store/useExamStore.ts` — Persistent Zustand store managing test session states.
- `src/lib/test-content.ts` — Reads stored test content into question groups with standard instructions.
- `src/lib/test-marking.ts` — Marks a paper (word limits, "choose TWO") and builds the results review.
- `src/lib/test-validation.ts` — The content checker used on upload and by `npm run check:content`.
- `src/lib/writing-content.ts`, `src/lib/speaking-content.ts` — Writing Task 1 chart data and essay types; Speaking test structure.
- `content/tests/` — The built-in mock tests; `seed_mock_tests.sql` is generated from them.
- `scripts/` — `check-content`, `build-seed`, `build-listening-audio` and `seed-database`.
- `src/lib/ielts-scoring.ts` — IELTS band conversion and answer marking.

---

## 📄 License
Private & Proprietary. All rights reserved.
