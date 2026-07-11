// Reference implementation — Express routes for portfolio management.
// Equivalent logic applies if using Next.js API routes instead; see docs/FOLDER_STRUCTURE.md.

const express = require("express");
const { z } = require("zod");
const { requireAuth } = require("../config/auth");
const { supabase } = require("../config/db");
const { getQuote } = require("../lib/marketData");

const router = express.Router();

const holdingSchema = z.object({
  ticker: z.string().min(1).max(10),
  exchange: z.string().default("NASDAQ"),
  shares: z.number().positive(),
  avgCost: z.number().nonnegative(),
});

// GET /api/portfolio — list holdings with live P&L for the authenticated user
router.get("/", requireAuth, async (req, res) => {
  const { data: portfolio, error } = await supabase
    .from("portfolios")
    .select("id, holdings(*)")
    .eq("user_id", req.user.id)
    .single();

  if (error) return res.status(404).json({ error: "Portfolio not found" });

  const enriched = await Promise.all(
    portfolio.holdings.map(async (h) => {
      const quote = await getQuote(h.ticker).catch(() => null);
      const price = quote?.price ?? h.avg_cost;
      const marketValue = price * h.shares;
      const costBasis = h.avg_cost * h.shares;
      return {
        ...h,
        currentPrice: price,
        marketValue,
        costBasis,
        pnl: marketValue - costBasis,
        pnlPct: costBasis > 0 ? ((marketValue - costBasis) / costBasis) * 100 : 0,
      };
    })
  );

  res.json({ portfolioId: portfolio.id, holdings: enriched });
});

// POST /api/portfolio/holdings — add a new holding
router.post("/holdings", requireAuth, async (req, res) => {
  const parsed = holdingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { data: portfolio } = await supabase
    .from("portfolios")
    .select("id")
    .eq("user_id", req.user.id)
    .single();

  const { data, error } = await supabase
    .from("holdings")
    .insert({
      portfolio_id: portfolio.id,
      ticker: parsed.data.ticker.toUpperCase(),
      exchange: parsed.data.exchange,
      shares: parsed.data.shares,
      avg_cost: parsed.data.avgCost,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// DELETE /api/portfolio/holdings/:id
router.delete("/holdings/:id", requireAuth, async (req, res) => {
  // RLS ensures this only succeeds if the holding belongs to the caller's own portfolio.
  const { error } = await supabase.from("holdings").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

module.exports = router;
