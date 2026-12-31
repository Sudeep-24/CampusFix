# Campus Fix — Campus Issue Reporting & Resolution Platform

A full-stack university operations platform where students report campus problems, maintenance staff resolve them, and administrators monitor campus health in real time.

Demo Campus: **Alliance University, Bengaluru** (with clearly labelled sample building coordinates).

---

## Problem Statement

University maintenance requests are often lost across emails, spreadsheets, and messaging apps. Students lack visibility into repair progress, duplicate reports flood facilities teams, and administrators lack real-time metrics to prioritize critical safety hazards. **Campus Fix** centralizes reporting, triage, spatial mapping, and verified resolution in one accessible, multilingual platform.

## Key Features

- **Combined Operations Dashboard** — Fuses a warm bento student portal (CampusHub-inspired hero banner, smooth trend curves, radial SLA gauges) with a calm spatial command center (Helios-inspired interactive campus map centerpiece, segmented building health bars, gradient KPI bars with needle markers).
- **7-Stage Issue Lifecycle** — `Submitted → Under Review → Assigned → In Progress → Awaiting Verification → Resolved → Reopened` with full audit timeline.
- **Smart Priority Engine** — Scores tickets (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) from urgency, category operational impact, supporter count, unresolved age, building zone, and immediate safety flags — with human-readable reasons.
- **Duplicate Detection** — Live token/location matching suggests existing open reports while typing so students can support an issue instead of duplicating it.
- **Interactive Campus Map** — Leaflet + OpenStreetMap with building pins, status-colored issue markers, zoom chips, split map/list views, click-to-pick reporting pins, and admin coordinate editing.
- **16-Language Support + RTL** — English, Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu (RTL), Odia, French, Spanish, Arabic (RTL), and Chinese, with persistent preferences and clear English fallbacks.
- **Voice Features** — Browser speech-to-text reporting (never auto-submits), voice search, spoken language selection, and read-aloud summaries with typing fallbacks.
- **Cloudinary Photo Uploads** — Evidence and completion photos with validation, previews, progress, and graceful text-only fallback when unconfigured.
- **Explore Demo Mode** — Visitors can explore realistic sample issues, buildings, and charts without signing up; demo state stays completely separate from live database records.
- **Analytics & CSV Export** — Live Recharts dashboards with date filtering, building load, staff workload, resolution duration buckets, and one-click CSV download.

## Tech Stack

- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4
- **Database & ORM:** Neon PostgreSQL, Prisma ORM 6
- **Auth:** Auth.js v5 (Credentials + JWT sessions, role-based workflows)
- **Media:** Cloudinary
- **Maps:** Leaflet + OpenStreetMap (`react-leaflet` v5)
- **Charts:** Recharts
- **Validation:** Zod
- **Testing:** Vitest

## Architecture

```text
src/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── dashboard/                # Combined CampusHub + Helios operations dashboard
│   ├── issues/                   # All issues, multi-step new report, [id] detail timeline
│   ├── my-reports/               # Personal student reports
│   ├── map/                      # Full interactive campus map + list split view
│   ├── staff/                    # Maintenance staff task queue
│   ├── admin/                    # Triage, building coordinate editor, CSV export
│   ├── analytics/                # Live metrics & interactive charts
│   ├── notifications/            # In-app notifications & mark-as-read
│   ├── settings/                 # Language (16 + RTL), voice, theme, demo toggle
│   ├── auth/                     # Login & student registration
│   └── api/                      # REST endpoints (issues, votes, notes, upload, analytics, admin)
├── components/                   # AppShell, CampusMap, VoiceControls, UI badges, Context
├── lib/                          # prisma, auth, priority, duplicates, validators, cloudinary, i18n
└── types/                        # NextAuth type augmentation
prisma/
├── schema.prisma                 # 14 relational models with indexes
└── seed.ts                       # Alliance University Bengaluru idempotent seed
tests/
└── core.test.ts                  # Vitest unit tests
```

## Local Setup

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
```

Configure `.env.local` (never commit secrets to GitHub):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_TRUST_HOST="true"
NEXTAUTH_URL="http://localhost:3000"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Database (Neon) Setup, Migrations & Seed

```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

## Demo Accounts

All seeded demo accounts use password **`CampusFix@2026`**:
- **Admin:** `admin@campusfix.edu`
- **Staff:** `rajesh.staff@campusfix.edu` | `vikram.it@campusfix.edu`
- **Student:** `aarav.student@campusfix.edu` | `ananya.student@campusfix.edu`

Or click **Explore Demo** on the landing page to browse isolated sandbox data without signing in.

## Testing & Verification

```bash
npx vitest run
npx tsc --noEmit
npm run lint
npm run build
```

## Vercel Deployment

1. Push the repository to GitHub (verify `.env.local` is ignored).
2. Import the repo into **Vercel**.
3. Add all environment variables from `.env.example` in Vercel Project Settings (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `CLOUDINARY_*`, `NEXT_PUBLIC_APP_URL`).
4. Ensure build command runs `prisma generate && next build`.
5. Run `npx prisma db push` and `npx tsx prisma/seed.ts` once against your production Neon database.

## Screenshots

Add screenshots of your local or deployed instance under `public/screenshots/` and link them here:
- Landing Page
- Combined Operations Dashboard (Light & Dark)
- Multi-Step Report Form with Duplicate Detection
- Interactive Campus Map

## Known Limitations

- Voice recognition (`SpeechRecognition`) depends on browser support (best in Chrome/Edge); unsupported browsers fall back to typing.
- Non-English UI strings currently cover primary navigation, dashboard, status, and hero labels with clear English fallbacks for secondary strings; original user-submitted issue text is preserved verbatim.
- Building map coordinates are sample demo pins around Alliance University, Bengaluru and can be edited in the Admin Console.
