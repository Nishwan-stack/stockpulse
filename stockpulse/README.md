# StockPulse — Real-Time Stock Market Dashboard

A modern, fintech-grade stock market dashboard: live indices, candlestick charts, a market heatmap, portfolio tracking, multi-list watchlists with price alerts, financial news, and AI-powered insights — with a dark/light glassmorphism UI.

![Status](https://img.shields.io/badge/status-demo--ready-3ddc97) ![License](https://img.shields.io/badge/license-MIT-blue)

## 🚀 Live demo

The `/app` folder is a **fully working, deployable demo** — plain HTML/CSS/JS, no build step, no API keys required. Real-time charts, indices, heatmap, and news come from embedded TradingView widgets; portfolio, watchlists, alerts, and AI insights run on a client-side simulated data engine so every feature is genuinely interactive out of the box.

```bash
cd app
npx serve .
# or just open app/index.html in a browser
```

Deploy in one click to Vercel or GitHub Pages — see `docs/DEPLOYMENT.md`.

## ✨ Features

**Dashboard Home** — live ticker tape, global indices (S&P 500, Nasdaq, Dow, Nifty 50, Sensex), top gainers/losers/most active, sector heatmap, real exchange open/closed clocks (NYSE, LSE, NSE, TSE).

**Stocks & Charts** — search by ticker or company, live candlestick charts with built-in timeframes (1D → 5Y) and technical indicators (SMA, RSI, volume), key stats, technical analysis gauge, company profile, fundamentals, and symbol-specific news.

**Portfolio Tracker** — add holdings, live-simulated profit & loss, cost basis, asset allocation donut chart, 30-day performance chart.

**Watchlists** — multiple named lists, add/remove tickers, price alerts with toast notifications, daily summary.

**Market News** — live financial headlines and an economic calendar.

**AI Insights** — natural-language stock queries, auto-generated stock summaries, a market sentiment gauge, and portfolio risk analysis (rule-based demo engine; swap in the Claude API server-side for production — see `server-reference/lib/claude.ts`).

**UI** — dark/light mode, glassmorphism cards, sidebar navigation, fully responsive down to mobile.

## 📁 Repository structure

```
stockpulse/
├── app/                  # ⭐ Working static demo (deploy this as-is)
├── docs/                 # Architecture, DB schema, folder structure, auth & deployment guides
└── server-reference/     # Reference Next.js/Express + API integration code (Finnhub, Alpha Vantage,
                           # Twelve Data, Claude, Supabase) for building the full production backend
```

## 🏗️ Production architecture (target)

| Layer | Tech |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS, Recharts + TradingView widgets |
| Backend | Node.js, Express (for WebSocket streaming) + Next.js API routes |
| Database | PostgreSQL via Supabase (with Row-Level Security) |
| Market data | Finnhub, Alpha Vantage, Twelve Data |
| AI | Claude API (server-side) |
| Auth | Clerk or Firebase Auth |
| Caching | Upstash Redis |
| Deployment | Vercel (+ Render/Fly.io for WebSocket service if needed) |

Full details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/DATABASE_SCHEMA.sql`](docs/DATABASE_SCHEMA.sql) · [`docs/FOLDER_STRUCTURE.md`](docs/FOLDER_STRUCTURE.md) · [`docs/AUTH.md`](docs/AUTH.md) · [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

## 🖥️ Tech highlights

- Zero-config real-time market data via embedded TradingView widgets (no API key, no rate limits, no CORS issues)
- Simulated price engine (deterministic seeded random walk) powers portfolio/watchlist math so those features are fully functional offline/without a paid data plan
- Reference server code for a real Finnhub/Alpha Vantage/Twelve Data/Claude-powered backend, ready to wire in when you're ready to go beyond the demo

## 📄 License

MIT — free to use for portfolio projects, hackathons, and interviews.
