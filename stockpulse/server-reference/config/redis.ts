// Reference implementation — Upstash Redis client for quote/candle caching.

import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

// Usage:
//   await redis.set("quote:AAPL", quoteObject, { ex: 10 });
//   const cached = await redis.get<Quote>("quote:AAPL");
