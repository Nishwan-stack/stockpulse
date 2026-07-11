# Deployment Guide

## Part 1 — Deploy the demo app (`/app`) — static, zero-config

The `/app` folder is plain HTML/CSS/JS with no build step. It deploys cleanly anywhere that serves static files.

### Vercel (recommended, matches the brief's suggested stack)
1. Push this repo to GitHub.
2. Go to vercel.com → **Add New Project** → import the repo.
3. Set **Root Directory** to `app`.
4. Framework preset: **Other** (no build command needed — leave Build Command and Output Directory blank, or set Output Directory to `.`).
5. Deploy. You'll get a live URL in under a minute.

### GitHub Pages (alternative, also zero-config)
1. Push this repo to GitHub.
2. Settings → Pages → Source: "Deploy from a branch."
3. Branch: `main`, folder: `/app` if GitHub Pages supports subfolder selection in your account, otherwise move the contents of `app/` to the repo root on a dedicated branch.
4. Save — live at `https://<username>.github.io/<repo>/`.

No environment variables or API keys are required for the demo: all "live" data comes from embedded TradingView widgets (no key) and a client-side simulated price engine for portfolio/watchlist math.

## Part 2 — Deploy the production build (Next.js + Express + Supabase)

### Prerequisites
- Supabase project (run `docs/DATABASE_SCHEMA.sql` in the SQL editor)
- API keys: Finnhub, Alpha Vantage, Twelve Data, Anthropic (Claude), Clerk or Firebase
- Upstash Redis instance (for caching)

### Environment variables (`.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

FINNHUB_API_KEY=
ALPHA_VANTAGE_API_KEY=
TWELVE_DATA_API_KEY=
ANTHROPIC_API_KEY=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

### Deploy the Next.js app → Vercel
1. Import the repo into Vercel, root directory = the Next.js app root (not `/app` demo folder).
2. Add all environment variables above under Project Settings → Environment Variables.
3. Deploy. Vercel handles the build (`next build`) and serverless API routes automatically.

### Deploy the WebSocket streaming service (if used) → Render / Fly.io / Railway
Vercel's serverless functions aren't suited to long-lived WebSocket connections. If you implement live tick streaming beyond what TradingView's widgets provide:
1. Deploy the `server/` Express + `ws` service to Render (or Fly.io/Railway).
2. Point the frontend's WebSocket client at that service's URL via `NEXT_PUBLIC_WS_URL`.
3. Ensure CORS/WS origin checks allow your Vercel deployment's domain.

### Database migrations
- Use the Supabase SQL editor for the initial schema, then adopt a migration tool (e.g. `supabase migration`, Prisma Migrate, or Drizzle Kit) for ongoing changes so schema history is versioned alongside the app.

### Post-deploy checklist
- [ ] RLS policies verified (a second test account cannot see the first account's holdings)
- [ ] API rate limits configured on `/api/ai/*` routes
- [ ] Sentry (or similar) wired up for error tracking
- [ ] Custom domain + HTTPS configured in Vercel
- [ ] Cron job (Vercel Cron or Supabase Edge Function) scheduled if you cache a nightly symbol list for search
