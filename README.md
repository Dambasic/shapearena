# Shape Arena — Women's Fitness Club (3-Tier Vercel Deployment)

This repository is structured as three independent Vercel-ready projects so **Backend**, **API**, and **Frontend** can each be deployed separately on Vercel from the same Git repository.

## Project Layout

```text
shape-arena/
├── backend/   # Vercel Project 1: Core storage & domain handlers (Upstash/Vercel KV + Vercel Blob + local disk fallback)
├── api/       # Vercel Project 2: Dedicated Vercel Serverless API gateway (/api/health, /api/publish-config, /api/upload-image)
├── frontend/  # Vercel Project 3: React 19 + Vite 6 + Tailwind v4 website & Admin Studio
├── package.json
└── .env.example
```

---

## Deploying Separately on Vercel (3 Projects)

### 1. Deploy `backend` (Root Directory: `backend`)
1. In Vercel, click **Add New → Project** and select this repository.
2. Set **Root Directory** to `backend`.
3. Vercel automatically uses `backend/vercel.json` (`npm run typecheck` + `backend/api/**/*.ts`).
4. (Recommended for live Admin Studio persistence on Vercel) Attach an **Upstash Redis / Vercel KV** store (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) and **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`).
5. Deploy and copy its URL (e.g. `https://shape-arena-backend.vercel.app`).

### 2. Deploy `api` (Root Directory: `api`)
1. Import the same repository again as a second Vercel project.
2. Set **Root Directory** to `api`.
3. In **Environment Variables**, set:
   - `BACKEND_SERVICE_URL=https://shape-arena-backend.vercel.app`
   - `ALLOWED_ORIGINS=https://<your-frontend-domain>` (or `*` during setup)
   - *(Optional)* `INTERNAL_API_SECRET=<same secret configured on backend>`
4. Deploy and copy its URL (e.g. `https://shape-arena-api.vercel.app`).
5. Endpoints exposed:
   - `GET /api/health` (also `/health`)
   - `GET /api/publish-config` & `POST /api/publish-config` (also `/publish-config`)
   - `POST /api/upload-image` (also `/upload-image`)

### 3. Deploy `frontend` (Root Directory: `frontend`)
1. Import the same repository again as a third Vercel project.
2. Set **Root Directory** to `frontend` (**Framework Preset**: `Vite`).
3. In **Environment Variables**, set:
   - `VITE_API_BASE_URL=https://shape-arena-api.vercel.app`
4. Deploy. All Admin Studio changes, gallery uploads, and live config reads will flow cleanly `frontend → api → backend`.

---

## Local Development

Run all checks & builds across the three packages:

```bash
npm run typecheck
npm run build
```

Run the 3 tiers locally in separate terminals (optional — `frontend` also includes a local dev fallback if `api` is stopped):

```bash
npm run dev:backend   # http://localhost:4000
BACKEND_SERVICE_URL=http://127.0.0.1:4000 npm run dev:api   # http://localhost:4001
npm run dev:frontend  # http://localhost:4173
```
