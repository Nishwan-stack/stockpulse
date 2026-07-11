-- StockPulse — PostgreSQL schema (designed for Supabase)
-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- USERS
-- Supabase Auth already provides auth.users; this table stores
-- app-specific profile data keyed to that auth user.
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  theme_preference text default 'dark' check (theme_preference in ('dark', 'light')),
  base_currency text default 'USD',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- PORTFOLIOS
-- A user can have multiple named portfolios (e.g. "Retirement", "Trading").
-- ============================================================
create table public.portfolios (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Portfolio',
  created_at timestamptz default now()
);

create index idx_portfolios_user_id on public.portfolios(user_id);

-- ============================================================
-- HOLDINGS
-- Individual positions within a portfolio.
-- ============================================================
create table public.holdings (
  id uuid primary key default uuid_generate_v4(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  ticker text not null,
  exchange text not null default 'NASDAQ',
  shares numeric(18,6) not null check (shares > 0),
  avg_cost numeric(18,4) not null check (avg_cost >= 0),
  purchased_at date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_holdings_portfolio_id on public.holdings(portfolio_id);
create index idx_holdings_ticker on public.holdings(ticker);

-- ============================================================
-- TRANSACTIONS
-- Full buy/sell history, used to recompute avg_cost and performance history.
-- ============================================================
create table public.transactions (
  id uuid primary key default uuid_generate_v4(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  ticker text not null,
  side text not null check (side in ('buy', 'sell')),
  shares numeric(18,6) not null check (shares > 0),
  price numeric(18,4) not null check (price >= 0),
  fee numeric(18,4) default 0,
  executed_at timestamptz not null default now()
);

create index idx_transactions_portfolio_id on public.transactions(portfolio_id);

-- ============================================================
-- WATCHLISTS
-- ============================================================
create table public.watchlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Watchlist',
  created_at timestamptz default now()
);

create index idx_watchlists_user_id on public.watchlists(user_id);

create table public.watchlist_items (
  id uuid primary key default uuid_generate_v4(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  ticker text not null,
  exchange text not null default 'NASDAQ',
  added_at timestamptz default now(),
  unique (watchlist_id, ticker)
);

create index idx_watchlist_items_watchlist_id on public.watchlist_items(watchlist_id);

-- ============================================================
-- PRICE ALERTS
-- ============================================================
create table public.price_alerts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticker text not null,
  condition text not null check (condition in ('above', 'below')),
  target_price numeric(18,4) not null,
  is_active boolean default true,
  triggered_at timestamptz,
  created_at timestamptz default now()
);

create index idx_price_alerts_user_id on public.price_alerts(user_id);
create index idx_price_alerts_active on public.price_alerts(is_active) where is_active = true;

-- ============================================================
-- CACHED QUOTES (optional persistence layer on top of Redis)
-- Useful for historical "last known good" fallback and simple analytics.
-- ============================================================
create table public.quote_cache (
  ticker text primary key,
  exchange text not null,
  price numeric(18,4) not null,
  change_pct numeric(9,4),
  volume bigint,
  market_cap numeric(20,2),
  pe_ratio numeric(9,2),
  dividend_yield numeric(6,3),
  week52_high numeric(18,4),
  week52_low numeric(18,4),
  updated_at timestamptz default now()
);

-- ============================================================
-- AI INSIGHTS CACHE
-- Short-lived cache of generated AI summaries to control LLM API cost.
-- ============================================================
create table public.ai_insights_cache (
  id uuid primary key default uuid_generate_v4(),
  ticker text not null,
  insight_type text not null check (insight_type in ('summary', 'sentiment', 'risk')),
  content text not null,
  generated_at timestamptz default now(),
  expires_at timestamptz not null
);

create index idx_ai_cache_ticker_type on public.ai_insights_cache(ticker, insight_type);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.portfolios enable row level security;
alter table public.holdings enable row level security;
alter table public.transactions enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.price_alerts enable row level security;

create policy "Users manage their own profile"
  on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage their own portfolios"
  on public.portfolios for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage holdings in their own portfolios"
  on public.holdings for all
  using (portfolio_id in (select id from public.portfolios where user_id = auth.uid()))
  with check (portfolio_id in (select id from public.portfolios where user_id = auth.uid()));

create policy "Users manage transactions in their own portfolios"
  on public.transactions for all
  using (portfolio_id in (select id from public.portfolios where user_id = auth.uid()))
  with check (portfolio_id in (select id from public.portfolios where user_id = auth.uid()));

create policy "Users manage their own watchlists"
  on public.watchlists for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage items in their own watchlists"
  on public.watchlist_items for all
  using (watchlist_id in (select id from public.watchlists where user_id = auth.uid()))
  with check (watchlist_id in (select id from public.watchlists where user_id = auth.uid()));

create policy "Users manage their own price alerts"
  on public.price_alerts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
