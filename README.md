# Campus Fix

### Smarter Campus Issue Reporting & Resolution

A full-stack campus operations platform that helps students report issues, maintenance teams manage repairs, and administrators monitor campus performance.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Campus_Fix-00A884?style=for-the-badge)](https://campus-fix-neon.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)](https://campus-fix-neon.vercel.app/)

**Live Website:** [https://campus-fix-neon.vercel.app/](https://campus-fix-neon.vercel.app/)

---

## Overview

Campus Fix brings campus maintenance reporting, issue tracking, staff assignments, and operational analytics into one platform.

Built around a demo campus at Alliance University, Bengaluru, the application supports multilingual reporting, voice input, interactive maps, photo evidence, and transparent issue prioritization.

## The Problem

Campus maintenance requests are often scattered across emails, messaging groups, and spreadsheets. This makes it difficult to track progress, avoid duplicate reports, and identify recurring problems.

Campus Fix provides a centralized workflow that gives students visibility into repairs and helps maintenance teams prioritize their work.

## Features

### Campus Operations Dashboard
- Live issue statistics and resolution metrics
- Interactive campus map with building and issue markers
- Priority queue for unresolved issues
- Category and status distribution charts
- Recent reports and resolution trends

### Issue Reporting
- Guided issue submission with location and category selection
- Photo attachments and previews
- Voice-to-text reporting with editable transcripts
- Suggestions for similar existing reports
- Voting on existing issues

### Smart Priority Scoring
- Calculates suggested priorities from issue characteristics
- Classifies issues as Low, Medium, High, or Critical
- Displays the reasons behind each suggested priority
- Supports administrator review

### Maintenance Workflow
- Staff assignment and progress tracking
- Work notes and completion evidence
- Issue status history
- Resolution review and feedback

### Multilingual & Accessible
- Language options for 16 languages
- Right-to-left layout support for Arabic and Urdu
- Browser-based voice input and read-aloud features
- Language preferences and English fallback text

### Analytics & Administration
- Date-filtered operational analytics
- Building-level issue distribution
- Staff workload monitoring
- CSV report export
- Building and coordinate management

## User Roles

| Role | Capabilities |
|---|---|
| Student | Report issues, support existing reports, track progress, and provide feedback |
| Maintenance Staff | View assignments, update progress, add notes, and submit completion evidence |
| Administrator | Review priorities, assign work, manage buildings, and view analytics |

## Issue Lifecycle

```text
Submitted
    ↓
Under Review
    ↓
Assigned
    ↓
In Progress
    ↓
Awaiting Verification
    ↓
Resolved
    ↓
Reopened if further work is needed
```

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Neon PostgreSQL |
| ORM | Prisma |
| Authentication | Auth.js |
| Image Storage | Cloudinary |
| Maps | Leaflet, OpenStreetMap |
| Charts | Recharts |
| Validation | Zod |
| Testing | Vitest |
| Deployment | Vercel |

## Architecture

```text
Browser
   │
   ▼
Next.js Application
   │
   ├── Dashboard & Reporting UI
   ├── Maps & Analytics
   └── API Routes
          │
          ├── Application Workflows
          ├── Prisma → Neon PostgreSQL
          └── Cloudinary → Image Storage
```

## Project Structure

```text
campus-fix/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── issues/
│   │   ├── map/
│   │   ├── staff/
│   │   ├── admin/
│   │   ├── analytics/
│   │   ├── notifications/
│   │   ├── settings/
│   │   ├── auth/
│   │   └── api/
│   ├── components/
│   ├── lib/
│   └── types/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── tests/
├── public/
├── .env.example
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Neon PostgreSQL database
- Cloudinary account for image uploads

### Installation

```bash
git clone https://github.com/Sudeep-24/CampusFix.git
cd CampusFix
npm install
```

### Environment Variables

Create a `.env.local` file using `.env.example` as a reference.

```env
DATABASE_URL=your_neon_connection_string

AUTH_SECRET=your_local_auth_secret
AUTH_TRUST_HOST=true

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use your own service values for local development.

### Database Setup

For a fresh development database, run

```bash
npx prisma generate
npx prisma db push
```

To populate the development database with sample campus data

```bash
npx tsx prisma/seed.ts
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Mode

Explore the platform using **Explore Demo** on the landing page.

Demo Mode includes sample campus buildings, issues, status histories, and dashboard metrics.

## Testing

```bash
npx vitest run
npx tsc --noEmit
npm run lint
npm run build
```

## Deployment

The application is deployed on Vercel.

**Live deployment**  
[https://campus-fix-neon.vercel.app/](https://campus-fix-neon.vercel.app/)

For your own deployment, import the GitHub repository into Vercel and configure the environment variables for your Neon and Cloudinary projects.

## Project Notes

- Alliance University building coordinates are sample locations for demonstration.
- Speech recognition availability varies by browser and language.
- Some secondary interface labels use English fallbacks.
- Cloudinary is required for persistent photo uploads.

## Author

**Sudeep P**  
Information Technology Student | Data Analytics & AI Enthusiast

- [GitHub](https://github.com/Sudeep-24)
- [LinkedIn](https://www.linkedin.com/in/sudeep-10943b446/)

---

Built to make campus maintenance more transparent, organized, and accessible. University, Bengaluru and can be edited in the Admin Console.
