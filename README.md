# Shape Arena — Women's Fitness Club (Vercel 3-Project + Supabase Deployment)

This repository is structured as three independent Vercel-ready projects backed by **Supabase** (Postgres + Storage):

- **`backend/`** — Vercel Project 1: Core storage service (reads/writes live config in Supabase Postgres `site_configs` and uploads photos to Supabase Storage bucket `shape-arena-media`, with local disk fallback for dev).
- **`api/`** — Vercel Project 2: Dedicated Serverless API gateway (`/api/health`, `/api/publish-config`, `/api/upload-image`) forwarding cleanly to `backend/`.
- **`frontend/`** — Vercel Project 3: React 19 + Vite 6 + Tailwind v4 website & Admin Studio (`/#/admin`).
- **`supabase/schema.sql`** — One-time SQL setup script for Supabase Postgres + Storage.

---

## Step 1: Set Up Supabase (Database & Media Storage)

1. Create a free project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - Creates `public.site_configs` table with Row Level Security.
   - Creates public Storage bucket `shape-arena-media`.
3. Copy your credentials from **Project Settings → API**:
   - **Project URL** (`SUPABASE_URL`, e.g. `https://xxxx.supabase.co`)
   - **`service_role` key** (`SUPABASE_SERVICE_ROLE_KEY`) — *keep server-side only; never put this in `frontend`.*

---

## Step 2: Deploy 3 Separate Projects on Vercel

Import `Pehchaan-Digital/ShapeArenaWebsite` on Vercel **three times**:

### Project 1 — `backend`
- **Root Directory**: `backend`
- **Environment Variables**:
  - `SUPABASE_URL` = `https://xxxx.supabase.co`
  - `SUPABASE_SERVICE_ROLE_KEY` = `your-service-role-key`
  - `ALLOWED_ORIGINS` = `*`
  - *(Optional)* `INTERNAL_API_SECRET` = `<random-secret>`
- Deploy and copy the URL (e.g. `https://shape-arena-backend.vercel.app`).
- Verify: `https://shape-arena-backend.vercel.app/api/health` → `"storage": { "config": "supabase", "media": "supabase" }`.

### Project 2 — `api`
- **Root Directory**: `api`
- **Environment Variables**:
  - `BACKEND_SERVICE_URL` = `https://shape-arena-backend.vercel.app`
  - `ALLOWED_ORIGINS` = `*` *(after frontend deploys, restrict to your frontend URL)*
  - *(Optional)* `INTERNAL_API_SECRET` = `<same-secret-as-backend>`
- Deploy and copy the URL (e.g. `https://shape-arena-api.vercel.app`).
- Verify: `https://shape-arena-api.vercel.app/api/health` → `"mode": "proxy"` and `backend.storage.config === "supabase"`.

### Project 3 — `frontend`
- **Root Directory**: `frontend` (**Framework Preset**: `Vite`)
- **Environment Variables**:
  - `VITE_API_BASE_URL` = `https://shape-arena-api.vercel.app`
- Deploy and open your live domain! Admin Studio is at `/#/admin` (default passcode: `shapearena2026`).
