// Simulated price engine — drives Portfolio, Watchlist, and AI Insights so those
// features work end-to-end without a paid market-data API key in this demo.
// Live charts/indices/news elsewhere in the app use the real TradingView widgets instead.

const PriceEngine = (() => {
  const state = {};
  const listeners = new Set();

  function seededRandom(seed) {
    let s = seed;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  function init() {
    UNIVERSE.forEach((stock, i) => {
      const rand = seededRandom(stock.ticker.charCodeAt(0) * 97 + i * 13);
      const history = [];
      let price = stock.basePrice * (0.85 + rand() * 0.1); // start near a 52w-low-ish point
      for (let d = 60; d >= 0; d--) {
        const drift = (rand() - 0.48) * 0.02;
        price = Math.max(1, price * (1 + drift));
        history.push({ t: d, price: +price.toFixed(2) });
      }
      const openPrice = history[history.length - 2].price;
      const last = history[history.length - 1].price;
      state[stock.ticker] = {
        ...stock,
        price: last,
        open: openPrice,
        prevClose: openPrice,
        volume: Math.round(5_000_000 + rand() * 40_000_000),
        high52: +(Math.max(...history.map((h) => h.price)) * 1.08).toFixed(2),
        low52: +(Math.min(...history.map((h) => h.price)) * 0.9).toFixed(2),
        history,
      };
    });
  }

  function tick() {
    Object.values(state).forEach((s) => {
      const volatility = 0.0015;
      const drift = (Math.random() - 0.5) * volatility;
      s.price = Math.max(0.5, +(s.price * (1 + drift)).toFixed(2));
      s.history.push({ t: -1, price: s.price });
      if (s.history.length > 260) s.history.shift();
      if (s.price > s.high52) s.high52 = s.price;
      if (s.price < s.low52) s.low52 = s.price;
    });
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function get(ticker) {
    return state[ticker];
  }

  function all() {
    return state;
  }

  function changePct(ticker) {
    const s = state[ticker];
    if (!s) return 0;
    return ((s.price - s.prevClose) / s.prevClose) * 100;
  }

  init();
  setInterval(tick, 3500);

  return { subscribe, get, all, changePct };
})();
