# StockPulse — Recommended Production Folder Structure (Next.js)

```
stockpulse/
├── app/
│   ├── (marketing)/
│   │   └── page.tsx                  # Public landing page
│   ├── (dashboard)/
│   │   ├── layout.tsx                # Sidebar + topbar shell, auth-guarded
│   │   ├── dashboard/page.tsx        # Market overview
│   │   ├── stocks/[ticker]/page.tsx  # Stock detail + charts
│   │   ├── portfolio/page.tsx
│   │   ├── watchlist/page.tsx
│   │   ├── news/page.tsx
│   │   └── ai/page.tsx
│   ├── api/
│   │   ├── quotes/[ticker]/route.ts
│   │   ├── candles/[ticker]/route.ts
│   │   ├── search/route.ts
│   │   ├── portfolio/route.ts
│   │   ├── portfolio/[id]/route.ts
│   │   ├── watchlist/route.ts
│   │   ├── alerts/route.ts
│   │   ├── news/route.ts
│   │   └── ai/
│   │       ├── summary/route.ts
│   │       ├── sentiment/route.ts
│   │       └── query/route.ts
│   ├── layout.tsx                    # Root layout, theme provider
│   └── globals.css
│
├── components/
│   ├── ui/                           # Buttons, inputs, modal, cards (design system)
│   ├── charts/                       # Recharts wrappers (allocation, performance)
│   ├── dashboard/                    # MarketOverview, TopMovers, Heatmap
│   ├── stocks/                       # StockHeader, TradingViewChart, KeyStats
│   ├── portfolio/                    # HoldingsTable, AddHoldingForm
│   ├── watchlist/                    # WatchlistTabs, AlertForm
│   ├── news/                         # NewsFeed, EconomicCalendar
│   └── ai/                           # AiQueryBox, SentimentGauge, RiskPanel
│
├── lib/
│   ├── marketData/
│   │   ├── index.ts                  # Unified getQuote/getCandles/getProfile/getNews
│   │   ├── finnhub.ts
│   │   ├── alphaVantage.ts
│   │   └── twelveData.ts
│   ├── ai/
│   │   └── claude.ts                 # Server-side Claude API wrapper
│   ├── supabase/
│   │   ├── client.ts                 # Browser client
│   │   └── server.ts                 # Server client (service role, RLS-aware)
│   ├── redis.ts                      # Upstash client for caching
│   ├── validation/                   # zod schemas per API route
│   └── utils.ts
│
├── hooks/
│   ├── useQuote.ts                   # React Query hook, polling
│   ├── usePortfolio.ts
│   ├── useWatchlist.ts
│   └── useTheme.ts
│
├── stores/
│   └── uiStore.ts                    # Zustand: active view, modals, theme
│
├── types/
│   ├── market.ts
│   ├── portfolio.ts
│   └── watchlist.ts
│
├── middleware.ts                     # Clerk/Firebase auth guard for (dashboard) routes
├── public/
│   └── logo.svg
├── docs/                             # Architecture, schema, deployment (this folder)
├── .env.local.example
├── tailwind.config.ts
├── next.config.js
├── package.json
└── tsconfig.json
```

## Key conventions

- **Route groups** `(marketing)` and `(dashboard)` separate the public site from the authenticated app without affecting the URL path.
- **`lib/marketData/index.ts`** is the only module the rest of the app imports from for quotes/candles/news — it hides which provider serviced a given request and handles fallback/retry.
- **Server-only secrets** (API keys) are read exclusively inside `lib/*` and `app/api/*` files, never inside `components/*` (which may render on the client).
- **`hooks/`** wrap React Query around the internal `/api/*` routes so components stay declarative (`const { data } = useQuote('AAPL')`).
