# IIBC Incubation CRM-ERP (Next.js 16 + Neon PostgreSQL)

Full-stack Next.js App Router conversion of the IIBC Incubation CRM-ERP platform, powered by **Neon Serverless PostgreSQL** and ready for **Vercel** deployment.

## Key Features
- **Dual-Shell UI (100% Preserved Branding & Styling):**
  - Desktop split-pane workspace (`>= 1024px`) for Projects, Users & RBAC Matrix, and Executive Dashboard.
  - Mobile-first container (`< 1024px`) with 24 bottom-sheet modals, swipe-to-dismiss gestures, and 5-tab bottom navigation.
- **Full-Stack Neon PostgreSQL Backend:**
  - Auto-initializes all 19+ relational tables and seeds initial cohort data on first connection (or via `npm run db:seed`).
  - JWT + BCrypt authentication (`jose` + `bcryptjs`) with account lockout, live DB session validation, and 6-module RBAC permissions.
  - All API routes rebuilt in Next.js Route Handlers (`/api/projects`, `/api/users`, `/api/evaluation`, `/api/team`, `/api/updates`, `/api/admin-chat`, `/api/notes/transcribe`, `/api/registration-links`, `/api/notifications`, `/api/calendar`, `/api/health`).
  - Serverless-compatible file & voice-note storage in Neon PostgreSQL (`/storage/uploads/registrations/...` & `/storage/uploads/voice_notes/...`).
  - PDF.js high-fidelity pitch deck slide viewer and fullscreen presentation stage.
  - AI Voice-to-Text transcription (Groq Whisper / OpenAI Whisper / custom microservice) with Web Speech API fallback.

## Environment Variables (Vercel & Local)
Copy `.env.example` to `.env.local` and configure:
- `DATABASE_URL` — Neon PostgreSQL connection string (`postgresql://...?sslmode=require`)
- `SESSION_SECRET` — Strong random string (32+ chars) for signing JWT session cookies
- `GROQ_API_KEY` or `OPENAI_API_KEY` (optional) — For Whisper voice-to-text transcription

## Local Development
```bash
npm install
npm run db:seed
npm run dev
```

## Vercel Deployment
1. Import `gowthamsakelu/iibc-nextjs` in Vercel.
2. Add `DATABASE_URL` and `SESSION_SECRET` in Vercel Project Settings → Environment Variables.
3. Deploy! The Neon schema and initial seed data will auto-initialize on first request.
