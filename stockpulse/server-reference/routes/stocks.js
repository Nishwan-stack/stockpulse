// Reference implementation — Express routes for stock data, search, and AI insights.

const express = require("express");
const { getQuote, getCandles, getProfile, getFundamentals, getNews } = require("../lib/marketData");
const { generateStockSummary, answerNaturalLanguageQuery } = require("../lib/claude");
const { rateLimit } = require("../config/rateLimit");

const router = express.Router();

// GET /api/quotes/:ticker
router.get("/quotes/:ticker", async (req, res) => {
  try {
    const quote = await getQuote(req.params.ticker.toUpperCase());
    res.json(quote);
  } catch (err) {
    res.status(502).json({ error: "Unable to fetch quote", detail: err.message });
  }
});

// GET /api/candles/:ticker?interval=1D|1W|1M|6M|1Y|5Y
router.get("/candles/:ticker", async (req, res) => {
  const interval = req.query.interval || "1M";
  try {
    const candles = await getCandles(req.params.ticker.toUpperCase(), interval);
    res.json({ ticker: req.params.ticker, interval, candles });
  } catch (err) {
    res.status(502).json({ error: "Unable to fetch candles", detail: err.message });
  }
});

// GET /api/stocks/:ticker/profile
router.get("/:ticker/profile", async (req, res) => {
  const [profile, fundamentals, news] = await Promise.all([
    getProfile(req.params.ticker).catch(() => null),
    getFundamentals(req.params.ticker).catch(() => null),
    getNews(req.params.ticker).catch(() => []),
  ]);
  res.json({ profile, fundamentals, news });
});

// GET /api/search?q=apple
router.get("/search", async (req, res) => {
  // In production, back this with a static symbol-list table (refreshed nightly)
  // rather than hitting the market-data provider per keystroke.
  const q = (req.query.q || "").toLowerCase();
  const results = SYMBOL_INDEX.filter(
    (s) => s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
  ).slice(0, 10);
  res.json(results);
});

// POST /api/ai/summary  { ticker }
router.post("/ai/summary", rateLimit({ windowMs: 60_000, max: 10 }), async (req, res) => {
  try {
    const ticker = req.body.ticker.toUpperCase();
    const [quote, fundamentals, news] = await Promise.all([
      getQuote(ticker),
      getFundamentals(ticker).catch(() => ({})),
      getNews(ticker).catch(() => []),
    ]);
    const summary = await generateStockSummary({
      ticker,
      name: ticker,
      price: quote.price,
      changePct: quote.changePct,
      peRatio: fundamentals.peRatio,
      dividendYield: fundamentals.dividendYield,
      week52High: quote.week52High,
      week52Low: quote.week52Low,
      recentHeadlines: news.slice(0, 3).map((n) => n.headline),
    });
    res.json({ ticker, summary });
  } catch (err) {
    res.status(502).json({ error: "AI summary failed", detail: err.message });
  }
});

// POST /api/ai/query  { question, tickers: string[] }
router.post("/ai/query", rateLimit({ windowMs: 60_000, max: 10 }), async (req, res) => {
  try {
    const quotes = await Promise.all(req.body.tickers.map((t) => getQuote(t)));
    const answer = await answerNaturalLanguageQuery(req.body.question, quotes.map((q) => ({ ...q, peRatio: null })));
    res.json({ answer });
  } catch (err) {
    res.status(502).json({ error: "AI query failed", detail: err.message });
  }
});

module.exports = router;
