# FirmLens — Evidence-Backed Ethiopian Company Intelligence Platform

FirmLens helps banks, suppliers, investors, and partners research Ethiopian businesses before entering commercial relationships. Every factual claim tracks its **source name**, **source URL**, **publication date** (or `Not found`), **access date**, **verification status** (`verified`, `unverified`, `disputed`, `outdated`), and **evidence notes**.

> **Honesty policy:** Missing fields are marked `Not found`. FirmLens never invents owners, registration numbers, employee counts, financial figures, or source links, and live AI research refuses to return claims without Google Search citations.

## Architecture

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend:** Express + TypeScript (`server.ts`, modular helpers in `server/`)
- **Database:** Microsoft SQL Server (`FirmLens`) with parameterized `mssql` queries and safe, idempotent migrations (`db/migrations/`)
- **AI Research:** Server-side `@google/genai` Interactions API (`gemini-helium`) with **required** Google Search grounding (`tools: [{ type: 'google_search' }]`) — zero silent ungrounded fallback.

## Dataset Tiers

1. **Curated Traditional (10 businesses — prioritized first):**
   Kadisco Paint and Adhesive Industry S.C., Alema Farms PLC, Sunshine Construction PLC, Kangaroo Shoe Factory PLC, Bal Ethiopia PLC *(explicitly marked **Unverified** — not conflated with BGI Ethiopia)*, MOHA Soft Drinks Industry S.C., ASER Construction PLC *(employee headcount discrepancy flagged **Disputed**)*, Kerchanshe Group *(washing station count discrepancy flagged **Disputed**)*, JERR PLC *(self-reported capital flagged **Unverified**)*, and Buluko Textile Share Company *(formerly Ayka Addis)*.
2. **Legacy Directory (27 records — retained separately):**
   All 27 earlier repository records remain searchable, clearly distinguished as `Legacy Dataset` and marked `Unverified` pending claim-level re-verification.
3. **Live Research:**
   Previously unknown Ethiopian companies researched via `/api/research` with mandatory web citations and saved to SQL Server when connected (or session-only fallback if local SQL Server is unreachable).

## Local Setup

### Prerequisites
- Node.js 20+
- Microsoft SQL Server (local or remote) for persistent storage
- Gemini API key (configured via server environment secret `GEMINI_API_KEY`)

### 1. Install & Configure
```bash
npm install
cp .env.example .env
```
Fill in `.env` locally (never commit `.env` or any secrets):
```env
GEMINI_API_KEY=your_key_here
DB_SERVER=localhost
DB_PORT=1433
DB_NAME=FirmLens
DB_USER=your_sql_user
DB_PASSWORD=your_sql_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true # local self-signed SQL Server dev only
```

### 2. Back Up, Inspect & Migrate SQL Server (Safe / Non-Destructive)
Follow `db/scripts/01_backup_and_restore.md`:
1. Back up first: `db/scripts/01_backup_firmlens.sql`
2. Export schema & audit read-only:
   - `db/scripts/02_export_schema_only.sql`
   - `db/scripts/03_export_sanitized_data.sql`
   - `db/scripts/04_audit_readonly.sql`
3. Apply additive, idempotent migrations (`db/migrations/README.md`):
   - `db/migrations/001_initial_schema.sql`
   - `db/migrations/002_indexes_and_views.sql`
4. Preview and run insert-only seed (never overwrites existing records):
   ```bash
   npx tsx server/seed.ts --dry-run
   npx tsx server/seed.ts
   ```

### 3. Run, Test & Build
```bash
# Development (Express + Vite middleware on port 3000)
npm run dev

# Type check & unit tests
npm run lint
npm test

# Production build & start
npm run build
npm start
```

## API Endpoints

- `GET /api/health` — liveness probe
- `GET /api/status` — active data source mode (`sql_server` vs `fallback_seed`) and counts by tier
- `GET /api/companies?q=&sector=&tier=&status=` — filtered directory search
- `GET /api/companies/:id` — full company profile with claim-level evidence
- `POST /api/research` — Zod-validated, rate-limited, strictly Google Search-grounded Ethiopian company research

## Judging & Competition Deliverables

- `docs/ONE_PAGE_DESCRIPTION.md` — One-page project description
- `docs/DEMO_VIDEO_PLAN.md` — Two-minute demonstration video plan
- `docs/AI_USAGE_AND_MISTAKE.md` — Concrete AI usage, detected mistakes, and engineering safeguards

## Business Model & Commercialization

FirmLens follows a **freemium business intelligence model**:
- **Free tier:** General company discovery, industry context, and publicly available company details.
- **Premium tier:** Evidence-backed intelligence including detailed ownership research, management information, business relationships, source documentation, verification reviews, historical records, and regularly updated reports.
- **Enterprise:** Research services, bulk intelligence, API integrations, and customized due-diligence reports.

Revenue comes from subscriptions, paid research reports, and enterprise services. We do **not** charge companies to influence their profiles or alter verification outcomes.

## Branch Workflow

All work is developed on feature branch `feat/evidence-backed-sqlserver`; `main` remains untouched until team review.
