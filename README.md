# Aura — Mood Tracking

![screenshot](./repository/screenshot.png)

A calm, beautiful full-stack mood tracking app. Capture how you feel in seconds,
add rich context, and let on-device pattern detection reveal the threads
connecting your days.

> **Stack:** React 19 (Vite) · Tailwind CSS v4 · shadcn-style UI on Radix ·
> Framer Motion · Recharts · Express · PostgreSQL · Prisma · Docker · Vercel-ready

---

## ✨ Features

![screenshot](./repository/screenshot2.png)

**Onboarding & Auth**
- Email/password auth with httpOnly JWT cookies
- **Multi-factor authentication** (TOTP authenticator apps, QR setup)
- Optional **biometric / PIN app-lock** (Face ID / fingerprint via WebAuthn)
- Guided onboarding: goals, mood-scale preference, reminder cadence

**Quick Check-in**
- 5- or 7-point mood scale with expressive emoji + color coding
- Intensity slider (1–10) for emotional volume
- Fast multi-select context tags (activities, sleep, social, diet, weather…)
- Optional free-form journaling

**Insights & Visualization**
- **Calendar heatmap** colored by daily dominant mood
- **Interactive trend graphs** (7 / 30 / 90 days) overlaying sleep & intensity
- **Smart insights** — lightweight ML-style pattern detection (day-of-week
  effects, sleep impact, tag impact, trend & streak detection)
- **Correlation analysis** (Pearson) of mood vs. sleep, weather, intensity & tags
- Mood distribution, top tags, streaks
- **Data export** to CSV / JSON

**Experience**
- Calming aurora aesthetic, light/dark/system themes
- Smooth Framer Motion transitions, fully responsive (mobile bottom-nav + desktop sidebar)

---

## 🧱 Architecture

```
[Onboarding/Auth] ──> [Daily Dashboard] ──> [Analytics & Heatmaps]
                            │
                    [Mood Logging Flow] ──> [Custom Tags / Journaling]
```

```
mood-tracking/
├── src/                  # React frontend (Vite SPA)
│   ├── components/        # UI primitives, layout, mood + analytics features
│   ├── hooks/             # auth, app-lock, react-query data hooks
│   ├── pages/             # landing, auth, onboarding, dashboard, analytics, settings
│   └── lib/               # api client, types, mood config, analytics helpers
├── server/               # Express + Prisma backend
│   ├── prisma/schema.prisma
│   └── src/               # app, routes, middleware, lib (auth, insights)
├── api/index.ts          # Vercel serverless entry (wraps the Express app)
├── Dockerfile            # frontend (nginx) image
├── server/Dockerfile     # backend image
├── docker-compose.yml    # db + server + web
└── vercel.json
```

The same Express app powers local dev (`server/src/server.ts`), Docker, and
Vercel serverless (`api/index.ts`).

---

## 🚀 Getting started (local dev)

### 1. Install

```bash
npm install
cp .env.example .env   # then edit JWT_SECRET etc.
```

### 2. Start PostgreSQL

Either use Docker for just the database:

```bash
docker run -d --name aura-pg \
  -e POSTGRES_USER=mood -e POSTGRES_PASSWORD=mood -e POSTGRES_DB=mood \
  -p 5432:5432 postgres:16-alpine
```

…or point `DATABASE_URL` in `.env` at any Postgres instance.

### 3. Create the schema & seed demo data

```bash
npm run db:push     # sync Prisma schema to the database
npm run db:seed     # optional: 90 days of demo data
```

Demo account → **demo@aura.app** / **demo12345**

### 4. Run the app

```bash
npm run dev:full    # runs Vite (5173) + Express API (4000) together
```

Open http://localhost:5173. The Vite dev server proxies `/api` → `:4000`.

> Prefer separate terminals? `npm run dev` (web) and `npm run server` (api).

---

## 🐳 Run everything with Docker

```bash
docker compose up --build
```

- Web (nginx, proxies `/api` to the API): http://localhost:8080
- API: http://localhost:4000
- PostgreSQL: localhost:5432

The backend container runs `prisma db push` on startup. To seed:

```bash
docker compose exec server npx tsx server/src/seed.ts
```

---

## ▲ Deploy to Vercel

1. Push this repo to GitHub and import it into Vercel.
2. Provision a hosted Postgres (Neon, Vercel Postgres, Supabase, …).
3. Set environment variables in the Vercel project:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NODE_ENV=production`
4. Deploy. Vercel builds the Vite SPA (`dist`) and serves the Express app as a
   serverless function at `/api/*` (see `vercel.json`). `prisma generate` runs in
   `postinstall`.
5. After the first deploy, run `npx prisma db push` against your production
   `DATABASE_URL` (locally or via a one-off job) to create the tables.

The frontend and API share an origin on Vercel, so auth cookies work out of the box.

---

## 🔧 Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run server` | Express API (tsx watch) |
| `npm run dev:full` | Web + API together |
| `npm run build` | Type-check + production build |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync Prisma schema to DB |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio |

---

## 🔐 Environment variables

See [`.env.example`](.env.example). Key ones:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing auth tokens |
| `CLIENT_ORIGIN` | Allowed browser origin(s) for CORS |
| `COOKIE_SECURE` | `true` for HTTPS; `false` for same-origin HTTP (Docker) |
| `VITE_API_URL` | Frontend API base (defaults to same-origin `/api`) |
