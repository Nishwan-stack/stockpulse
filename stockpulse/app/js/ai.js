// Rule-based "AI" insight engine for the demo. It reasons over the simulated PriceEngine
// data using simple heuristics (momentum, volatility, RSI-style overbought/oversold).
// In production, swap this for a real LLM call (e.g. the Claude API) on your backend —
// see docs/ARCHITECTURE.md for the recommended integration.

const AI = (() => {
  function stdev(nums) {
    const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
    const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length;
    return Math.sqrt(variance);
  }

  function rsiLike(history) {
    const recent = history.slice(-14);
    let gains = 0, losses = 0;
    for (let i = 1; i < recent.length; i++) {
      const diff = recent[i].price - recent[i - 1].price;
      if (diff > 0) gains += diff; else losses -= diff;
    }
    if (gains + losses === 0) return 50;
    return (gains / (gains + losses)) * 100;
  }

  function findTicker(text) {
    const upper = text.toUpperCase();
    const byTicker = UNIVERSE.find((u) => upper.includes(u.ticker));
    if (byTicker) return byTicker.ticker;
    const byName = UNIVERSE.find((u) => upper.includes(u.name.split(" ")[0].toUpperCase()));
    return byName ? byName.ticker : null;
  }

  function summarize(ticker) {
    const s = PriceEngine.get(ticker);
    if (!s) return "I couldn't find that ticker in the demo universe. Try AAPL, TSLA, NVDA, MSFT, and others.";
    const change = PriceEngine.changePct(ticker);
    const rsi = rsiLike(s.history);
    const vol = stdev(s.history.slice(-20).map((h) => h.price)) / s.price * 100;
    const trend = change > 1 ? "climbing" : change < -1 ? "pulling back" : "trading roughly flat";
    const momentum = rsi > 65 ? "showing overbought momentum" : rsi < 35 ? "showing oversold momentum" : "showing neutral momentum";
    const risk = vol > 3 ? "elevated short-term volatility" : vol > 1.2 ? "moderate volatility" : "relatively low volatility";

    return `${s.name} (${ticker}) is ${trend} today, ${change >= 0 ? "+" : ""}${change.toFixed(2)}%, last at $${s.price.toFixed(2)}. ` +
      `It's currently ${momentum} (demo RSI ≈ ${rsi.toFixed(0)}) and showing ${risk} over the past 20 sessions (σ ≈ ${vol.toFixed(1)}%). ` +
      `52-week range: $${s.low52.toFixed(2)} – $${s.high52.toFixed(2)}. P/E ≈ ${s.pe}, dividend yield ≈ ${s.div}%. ` +
      `This is a rule-based demo summary, not investment advice.`;
  }

  function answerQuery(text) {
    const ticker = findTicker(text);
    const lower = text.toLowerCase();

    if (!ticker) {
      return "I couldn't identify a ticker in your question. Try mentioning a symbol or company name, e.g. \"How is AAPL trending?\" or \"Is Tesla risky right now?\"";
    }
    if (lower.includes("risk") || lower.includes("volatil")) {
      const s = PriceEngine.get(ticker);
      const vol = stdev(s.history.slice(-20).map((h) => h.price)) / s.price * 100;
      const level = vol > 3 ? "elevated" : vol > 1.2 ? "moderate" : "low";
      return `${ticker} is showing ${level} short-term volatility (σ ≈ ${vol.toFixed(1)}% over 20 sessions). ${
        level === "elevated" ? "Position sizing and stop levels are worth extra attention here." : "Recent price action has been comparatively stable."
      } (Demo heuristic, not financial advice.)`;
    }
    if (lower.includes("trend") || lower.includes("doing") || lower.includes("perform")) {
      return summarize(ticker);
    }
    return summarize(ticker);
  }

  function marketSentiment() {
    const all = Object.values(PriceEngine.all());
    const avgChange = all.reduce((sum, s) => sum + PriceEngine.changePct(s.ticker), 0) / all.length;
    const score = Math.max(0, Math.min(100, 50 + avgChange * 8));
    let label = "Neutral";
    if (score > 65) label = "Bullish";
    else if (score > 55) label = "Mildly Bullish";
    else if (score < 35) label = "Bearish";
    else if (score < 45) label = "Mildly Bearish";
    return { score, label, avgChange };
  }

  function renderSentiment() {
    const el = document.getElementById("sentimentGauge");
    if (!el) return;
    const { score, label, avgChange } = marketSentiment();
    const color = score > 55 ? "var(--up)" : score < 45 ? "var(--down)" : "var(--accent-2)";
    el.innerHTML = `
      <div class="gauge-row">
        <span style="font-weight:700;color:${color};min-width:120px;">${label}</span>
        <div class="gauge-bar"><div class="gauge-fill" style="width:${score}%;background:${color};"></div></div>
        <span class="mono" style="font-size:0.8rem;color:var(--text-muted);">${score.toFixed(0)}/100</span>
      </div>
      <p style="margin-top:12px;font-size:0.82rem;color:var(--text-muted);">
        Demo sentiment index derived from the average simulated price change (${avgChange >= 0 ? "+" : ""}${avgChange.toFixed(2)}%) across the ${Object.keys(PriceEngine.all()).length}-ticker universe.
        In production this would blend price momentum with real news-sentiment scoring (e.g. via an NLP model over headline data).
      </p>`;
  }

  function renderPortfolioRisk() {
    const el = document.getElementById("riskAnalysisOut");
    if (!el) return;
    const holdings = Portfolio.getHoldings();
    if (holdings.length === 0) {
      el.textContent = "Add holdings in the Portfolio tab to see a risk breakdown here.";
      return;
    }
    let totalValue = 0;
    const bySector = {};
    holdings.forEach((h) => {
      const live = PriceEngine.get(h.ticker);
      if (!live) return;
      const value = live.price * h.shares;
      totalValue += value;
      bySector[live.sector] = (bySector[live.sector] || 0) + value;
    });

    const sectorEntries = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
    const topSector = sectorEntries[0];
    const concentration = topSector ? (topSector[1] / totalValue) * 100 : 0;

    const avgVol = holdings.reduce((sum, h) => {
      const live = PriceEngine.get(h.ticker);
      if (!live) return sum;
      return sum + stdev(live.history.slice(-20).map((p) => p.price)) / live.price * 100;
    }, 0) / holdings.length;

    let concentrationNote = concentration > 60
      ? `High concentration: ${concentration.toFixed(0)}% of your portfolio sits in ${topSector[0]}. Consider diversifying across sectors.`
      : concentration > 35
      ? `Moderate concentration in ${topSector[0]} (${concentration.toFixed(0)}%). Reasonably diversified overall.`
      : `Well diversified — no single sector exceeds ${concentration.toFixed(0)}% of holdings.`;

    let volNote = avgVol > 2.5
      ? "Your holdings show above-average short-term volatility as a group."
      : "Your holdings show moderate-to-low short-term volatility as a group.";

    el.innerHTML = `
      <p><strong>Sector breakdown:</strong> ${sectorEntries.map(([sec, val]) => `${sec} (${((val / totalValue) * 100).toFixed(0)}%)`).join(", ")}</p>
      <p>${concentrationNote}</p>
      <p>${volNote} (avg σ ≈ ${avgVol.toFixed(1)}% over 20 sessions).</p>
      <p style="color:var(--text-muted);font-size:0.8rem;">Demo heuristic analysis — not investment advice. A production build would incorporate beta, correlation matrices, and value-at-risk modeling.</p>
    `;
  }

  function init() {
    document.getElementById("aiQueryForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("aiQueryInput");
      const out = document.getElementById("aiAnswer");
      if (!input.value.trim()) return;
      out.textContent = answerQuery(input.value.trim());
    });

    const summarySelect = document.getElementById("aiSummaryTicker");
    summarySelect.innerHTML = UNIVERSE.map((u) => `<option value="${u.ticker}">${u.ticker} — ${u.name}</option>`).join("");
    document.getElementById("aiSummaryBtn").addEventListener("click", () => {
      document.getElementById("aiSummaryOut").textContent = summarize(summarySelect.value);
    });

    renderSentiment();
    renderPortfolioRisk();
    PriceEngine.subscribe(() => {
      renderSentiment();
      renderPortfolioRisk();
    });
  }

  return { init, summarize, answerQuery, renderPortfolioRisk };
})();
