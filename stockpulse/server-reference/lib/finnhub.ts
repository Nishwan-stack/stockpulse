// Reference implementation — Finnhub REST integration.
// Docs: https://finnhub.io/docs/api
// Requires FINNHUB_API_KEY set as a server-only environment variable.

const BASE_URL = "https://finnhub.io/api/v1";

function authed(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}token=${process.env.FINNHUB_API_KEY}`;
}

export async function getQuoteFromFinnhub(ticker: string) {
  const [quoteRes, profileRes] = await Promise.all([
    fetch(authed(`${BASE_URL}/quote?symbol=${ticker}`)),
    fetch(authed(`${BASE_URL}/stock/profile2?symbol=${ticker}`)),
  ]);

  if (!quoteRes.ok) throw new Error(`Finnhub quote failed: ${quoteRes.status}`);
  const quote = await quoteRes.json();
  const profile = profileRes.ok ? await profileRes.json() : {};

  return {
    ticker,
    price: quote.c,
    changePct: quote.dp,
    volume: quote.v ?? 0,
    marketCap: profile.marketCapitalization ?? 0,
    peRatio: null, // Finnhub basic financials endpoint required for this — see getFundamentals
    dividendYield: null,
    week52High: quote.h,
    week52Low: quote.l,
    source: "finnhub" as const,
    fetchedAt: new Date().toISOString(),
  };
}

export async function getProfileFromFinnhub(ticker: string) {
  const res = await fetch(authed(`${BASE_URL}/stock/profile2?symbol=${ticker}`));
  if (!res.ok) throw new Error(`Finnhub profile failed: ${res.status}`);
  const data = await res.json();
  return {
    ticker,
    name: data.name,
    industry: data.finnhubIndustry,
    sector: data.gicsSector ?? null,
    ceo: null, // Not provided by Finnhub free tier — combine with a fundamentals provider if needed
    country: data.country,
    exchange: data.exchange,
    ipo: data.ipo,
    logo: data.logo,
    weburl: data.weburl,
  };
}

export async function getNewsFromFinnhub(ticker?: string) {
  const url = ticker
    ? `${BASE_URL}/company-news?symbol=${ticker}&from=${daysAgo(7)}&to=${today()}`
    : `${BASE_URL}/news?category=general`;
  const res = await fetch(authed(url));
  if (!res.ok) throw new Error(`Finnhub news failed: ${res.status}`);
  const data = await res.json();
  return data.map((item: any) => ({
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    url: item.url,
    image: item.image,
    publishedAt: new Date(item.datetime * 1000).toISOString(),
  }));
}

function today() {
  return new Date().toISOString().slice(0, 10);
}
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
