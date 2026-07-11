# StockPulse — Application Architecture

This document describes the **production architecture** for StockPulse (Next.js + Express + Postgres/Supabase + real market-data APIs). The `/app` folder in this repo is a working **front-end demo** of the same product — see `README.md` at the repo root for how the demo differs from this target architecture.

## 1. High-Level Overview

```
┌───────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                          │
│   Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS       │
│   Recharts (custom charts) + TradingView widgets (live chart/news)     │
└───────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS (REST + WebSocket)
┌────────────────────────────────────▼───────────────────────────────────┐
│                          APPLICATION LAYER (Vercel)                    │
│  Next.js API Routes (edge/serverless) — thin proxy + auth guard        │
│  OR standalone Node.js/Express API (for WebSocket streaming & cron)    │
└───────┬───────────────┬───────────────┬───────────────┬────────────────┘
        │               │               │               │
        ▼               ▼               ▼               ▼
 ┌────────────┐  ┌──────────────┐ ┌────────────┐ ┌────────────────┐
 │ Auth        │  │ Market Data  │ │ Postgres    │ │ AI Insights     │
 │ Clerk /     │  │ Aggregator   │ │ (Supabase)  │ │ Service         │
 │ Firebase    │  │ (Finnhub,    │ │ users,      │ │ Claude API      │
 │ Auth        │  │ AlphaVantage,│ │ portfolios, │ │ (sentiment,     │
 │             │  │ Twelve Data) │ │ watchlists  │ │ summaries, NLQ) │
 └────────────┘  └──────────────┘ └────────────┘ └────────────────┘
        │               │
        ▼               ▼
 ┌────────────┐  ┌──────────────────────────┐
 │ Session /   │  │ Redis (Upstash) — cache   │
 │ JWT cookies │  │ quote data 5–15s TTL,     │
 │             │  │ rate-limit outbound calls │
 └────────────┘  └──────────────────────────┘
```

## 2. Frontend

- **Framework**: Next.js 14 (App Router), React 18, TypeScript.
- **Styling**: Tailwind CSS + CSS variables for dark/light theme tokens; glassmorphism via `backdrop-blur` utilities.
- **State**: React Query (TanStack Query) for server-state (quotes, portfolio, watchlists) with polling/WebSocket-driven cache updates; Zustand for local UI state (active view, theme, modals).
- **Charts**: Recharts for portfolio allocation/performance (fully controlled, themeable); embedded TradingView widgets for live candlestick charts, heatmap, ticker tape, and news (zero-cost real-time data with no key).
- **Auth**: Clerk (or Firebase Auth) React SDK — session available via `useUser()`/`useAuth()` hooks, guarded routes via middleware.

## 3. Backend

Two viable patterns — pick based on team size / hosting:

**A. Next.js API routes only (simplest, fully on Vercel)**
- `app/api/quotes/[ticker]/route.ts` — proxies + caches a market-data provider
- `app/api/portfolio/route.ts` — CRUD against Supabase, auth-guarded
- `app/api/ai/insights/route.ts` — calls Claude API server-side with portfolio/ticker context
- Works well for request/response endpoints; use **Supabase Realtime** or short polling (5–15s) for "live" updates instead of a persistent socket.

**B. Standalone Express service (for true WebSocket streaming)**
- `server/` — Node.js + Express + `ws` for a persistent client connection
- Subscribes to a provider's WebSocket (e.g. Finnhub `wss://ws.finnhub.io`) and re-broadcasts ticks to connected clients for symbols they're watching
- Runs on Render/Fly.io/Railway (not Vercel serverless, which doesn't hold long-lived sockets well)
- Next.js frontend still hosted on Vercel, calling this service's REST + WS endpoints

Most teams start with (A) and add (B) only once true tick-by-tick streaming is required beyond what TradingView's embedded widgets already provide for charting.

## 4. Market Data Providers

| Provider     | Used for                                  | Notes |
|--------------|--------------------------------------------|-------|
| Finnhub      | Real-time quotes, company profile, news, earnings calendar | Generous free tier, WebSocket streaming available |
| Alpha Vantage| Historical OHLCV, fundamental data, technical indicators | Free tier is rate-limited (5 req/min) — cache aggressively |
| Twelve Data  | Backup/alternate quotes + intraday candles | Useful for redundancy / failover |
| TradingView (widgets) | Charting, heatmap, ticker tape, news timeline, economic calendar | No API key; embed-only, cannot be read into app JS state (iframe-isolated) |

**Recommended pattern**: a single `lib/marketData.ts` abstraction with one function per capability (`getQuote`, `getCandles`, `getProfile`, `getNews`) that internally picks a provider and normalizes the response shape, so swapping/adding providers doesn't ripple through the UI.

## 5. Caching & Rate Limits

- Redis (Upstash, serverless-friendly) caches quote responses for 5–15 seconds and OHLCV/candle data for longer (1–24h depending on interval).
- A queue/backoff wrapper around provider calls prevents free-tier rate-limit errors from surfacing to users; serve last-known-good cached data with a "stale" flag instead of erroring.

## 6. AI Insights Service

- Server-side endpoint (`/api/ai/*`) builds a structured prompt from: ticker fundamentals, recent price history, and (optionally) recent headlines, then calls the Claude API.
- Never call an LLM API directly from the browser — API keys must stay server-side.
- Cache AI-generated summaries per ticker for a short window (e.g. 15–30 min) to control cost, since the underlying data doesn't change meaningfully tick-to-tick.

## 7. Security

- All market-data and AI API keys live in server environment variables only, never exposed to the client bundle.
- Auth-guarded API routes verify the Clerk/Firebase session server-side before touching portfolio/watchlist data.
- Postgres row-level security (Supabase) scopes every row to `auth.uid()` so a user can only ever read/write their own holdings and watchlists.
- Input validation (zod) on every API route, especially numeric fields (shares, price) to avoid NaN/negative-value corruption.

## 8. Observability

- Vercel Analytics + Sentry for frontend error tracking.
- Structured logging on the Express/WebSocket service (pino), with alerting on provider error-rate spikes.
