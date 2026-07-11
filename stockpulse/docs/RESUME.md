# Resume Project Description

## Short version (one line)

**StockPulse — Real-Time Stock Market Dashboard** | Next.js, TypeScript, Tailwind CSS, Node.js, PostgreSQL
Built a full-stack fintech dashboard with live market data, portfolio tracking, watchlists with price alerts, and AI-powered stock insights; designed a responsive glassmorphism UI with dark/light modes.

## Bullet-point version (for resume/portfolio)

**StockPulse — Real-Time Stock Market Dashboard**
*Personal Project | Next.js · React · TypeScript · Tailwind CSS · Node.js · PostgreSQL (Supabase) · Claude API*

- Designed and built a production-style stock market dashboard covering live indices, candlestick charts with technical indicators, a sector heatmap, and financial news, integrating real-time market data with zero added latency cost by combining a REST/caching layer (Finnhub, Alpha Vantage, Twelve Data) with embedded TradingView chart widgets.
- Implemented a full portfolio tracking system (CRUD holdings, live P&L calculation, asset allocation and performance visualizations with Recharts) backed by a normalized PostgreSQL schema with Row-Level Security to guarantee per-user data isolation.
- Built multi-list watchlist management with configurable price alerts and daily summary generation.
- Developed an AI insights module that generates natural-language stock summaries, sentiment scoring, and portfolio risk analysis by prompting the Claude API with structured market data server-side.
- Architected authentication (Clerk), caching (Upstash Redis), and rate-limiting for third-party API calls to keep the app performant and cost-controlled under free-tier data provider limits.
- Designed a responsive, accessible fintech UI with dark/light themes and glassmorphism styling, achieving full functionality from mobile through desktop breakpoints.
- Deployed on Vercel with environment-based configuration for staging/production; documented complete system architecture, database schema, and API integration patterns for team handoff.

## Elevator pitch (for interviews)

"StockPulse is a stock market dashboard I built to practice full-stack fintech product development — think a lightweight Bloomberg or Yahoo Finance. It pulls live prices, charts, and news from real market-data APIs, lets users track a portfolio with live profit-and-loss, manage watchlists with price alerts, and get AI-generated stock summaries and risk analysis powered by the Claude API. I designed the whole system end-to-end: database schema with row-level security, a caching layer to stay within free-tier API limits, and a responsive dark/light glassmorphism UI."

## Skills demonstrated

`Full-stack development` `API integration & abstraction` `Database design (PostgreSQL/RLS)` `Real-time data handling` `Caching strategy` `AI/LLM integration` `Responsive UI/UX design` `Authentication & authorization` `Cloud deployment (Vercel)` `Technical documentation`
