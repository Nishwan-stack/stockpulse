// Reference implementation — unified market-data abstraction.
// This file is illustrative (not wired into a running server in this repo).
// Wire it into Next.js API routes per docs/FOLDER_STRUCTURE.md.

import { getQuoteFromFinnhub, getProfileFromFinnhub, getNewsFromFinnhub } from "./finnhub";
import { getCandlesFromAlphaVantage, getFundamentalsFromAlphaVantage } from "./alphaVantage";
import { getQuoteFromTwelveData } from "./twelveData";
import { redis } from "../config/redis";

export interface Quote {
  ticker: string;
  price: number;
  changePct: number;
  volume: number;
  marketCap: number;
  peRatio: number | null;
  dividendYield: number | null;
  week52High: number;
  week52Low: number;
  source: "finnhub" | "twelvedata" | "cache";
  fetchedAt: string;
}

const QUOTE_TTL_SECONDS = 10;

/**
 * Get a real-time quote, preferring Finnhub, falling back to Twelve Data,
 * and serving a short-lived cached value if both providers fail.
 */
export async function getQuote(ticker: string): Promise<Quote> {
  const cacheKey = `quote:${ticker}`;
  const cached = await redis.get<Quote>(cacheKey);
  if (cached && !isStale(cached.fetchedAt, QUOTE_TTL_SECONDS)) {
    return cached;
  }

  try {
    const quote = await getQuoteFromFinnhub(ticker);
    await redis.set(cacheKey, quote, { ex: QUOTE_TTL_SECONDS * 6 }); // keep a longer-lived fallback copy
    return quote;
  } catch (err) {
    console.error(`[marketData] Finnhub failed for ${ticker}, falling back`, err);
  }

  try {
    const quote = await getQuoteFromTwelveData(ticker);
    await redis.set(cacheKey, quote, { ex: QUOTE_TTL_SECONDS * 6 });
    return quote;
  } catch (err) {
    console.error(`[marketData] Twelve Data failed for ${ticker}`, err);
  }

  if (cached) {
    return { ...cached, source: "cache" };
  }

  throw new Error(`All providers failed for ${ticker} and no cache available`);
}

export async function getCandles(ticker: string, interval: "1D" | "1W" | "1M" | "6M" | "1Y" | "5Y") {
  const cacheKey = `candles:${ticker}:${interval}`;
  const cached = await redis.get(cacheKey);
  if (cached) return cached;

  const candles = await getCandlesFromAlphaVantage(ticker, interval);
  const ttl = interval === "1D" ? 60 : 60 * 60 * 6; // shorter cache for intraday
  await redis.set(cacheKey, candles, { ex: ttl });
  return candles;
}

export async function getProfile(ticker: string) {
  return getProfileFromFinnhub(ticker);
}

export async function getFundamentals(ticker: string) {
  return getFundamentalsFromAlphaVantage(ticker);
}

export async function getNews(ticker?: string) {
  return getNewsFromFinnhub(ticker);
}

function isStale(fetchedAt: string, ttlSeconds: number): boolean {
  return Date.now() - new Date(fetchedAt).getTime() > ttlSeconds * 1000;
}
