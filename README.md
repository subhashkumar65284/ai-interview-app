# Panel — AI Interview Practice App

An AI-powered mock interview platform: role/level-specific questions, dynamic
follow-ups, multi-dimensional AI evaluation, and a dashboard that tracks
progress and weak areas over time.

This build implements **Phase 1 + Phase 2** of the PRD on a **MERN** stack
(MongoDB, Express, React, Node):

- Authentication (register/login, JWT access + refresh tokens, profile)
- Interview setup (role, level, type, topics, difficulty, question count)
- AI-generated questions delivered one at a time, with a per-question timer
- Dynamic AI follow-up questions based on the candidate's answer
- AI evaluation (technical accuracy, completeness, clarity, overall score)
  with ideal-answer comparison, missing concepts, and a rewritten answer
- Dashboard: totals, average/best score, recent interviews, strong/weak
  topics, progress-over-time chart
- Full interview history and a detailed per-session report

**Not included in this build** (later phase per the PRD): resume-based
interviews, native mobile, billing. Coding-mode interviews with sandboxed
code execution have been dropped from the near-term roadmap entirely to keep
this build simple. The interview-type selector in the UI includes "Resume"
as a disabled placeholder so the data model and UI don't need to change
when that lands.

## Architecture

```
interview-app/
  backend/     Express API, MongoDB (Mongoose), JWT auth, Gemini-backed AI service
  frontend/    React (Vite), Tailwind CSS, React Router, Recharts
```

The AI logic lives entirely in `backend/src/services/aiService.js`. It calls
the Google Gemini API (via Google AI Studio) with prompts that force strict JSON output, so
question generation, follow-up decisions, answer evaluation, and the final
session report are all structured data the rest of the app can render
directly — no parsing of free-form prose.

Interview state is model as one `Interview` document per session, holding
every question (including AI-injected follow-ups), the candidate's answers,
and each answer's evaluation. This keeps "auto-save as you go" simple: every
answer submission is a single write, so a dropped connection mid-session
never loses progress (a P1 non-functional requirement in the PRD).

## Setup

### Prerequisites

- Node.js 18+
- A MongoDB instance (local or [Atlas](https://www.mongodb.com/atlas))
- A Gemini API key, free from [Google AI Studio](https://aistudio.google.com/apikey)

### Backend

```bash
cd backend
cp .env.example .env    # fill in MONGO_URI, JWT secrets, GEMINI_API_KEY
npm install
npm run dev              # starts on http://localhost:5000
```

Generate strong values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`, e.g.:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Frontend

```bash
cd frontend
cp .env.example .env    # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev              # starts on http://localhost:5173
```

Open `http://localhost:5173`, create an account, and start a session.

## API overview

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/refresh` | Rotate access/refresh tokens |
| GET/PATCH | `/api/auth/me` | Read/update profile |
| POST | `/api/interviews` | Start a session (AI generates the question set) |
| GET | `/api/interviews` | List sessions (filter by `type`, `role`, `status`) |
| GET | `/api/interviews/:id` | Fetch one session |
| POST | `/api/interviews/:id/questions/:order/answer` | Submit an answer (triggers evaluation + possible follow-up) |
| POST | `/api/interviews/:id/complete` | Finalize the session (AI generates the report) |
| POST | `/api/interviews/:id/abandon` | Mark a session abandoned |
| GET | `/api/dashboard` | Aggregated stats for the dashboard |

## Notes on cost & reliability (see PRD §7–8)

- Every AI call in `aiService.js` goes through one helper (`callForJSON`) —
  a good place to add retries, caching, or a queue if usage grows.
- Rate limiting is applied at the API gateway level (`express-rate-limit`)
  as a first line of defense against runaway AI spend; add per-user usage
  caps before a public beta.
- Evaluation consistency (PRD risk: "scores must be reasonably repeatable")
  will need prompt calibration against a labeled answer set post-launch —
  the prompts in `aiService.js` are a first pass, not final.

## Next build targets (Phase 4)

- Resume-based interviews: PDF/DOCX parsing → extracted skills/projects →
  targeted question generation.
- Weak-area recommendations and a downloadable (PDF) report export.
