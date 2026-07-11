// Reference implementation — Twelve Data REST integration (fallback quote provider).
// Docs: https://twelvedata.com/docs
// Requires TWELVE_DATA_API_KEY as a server-only environment variable.

const BASE_URL = "https://api.twelvedata.com";

export async function getQuoteFromTwelveData(ticker: string) {
  const res = await fetch(`${BASE_URL}/quote?symbol=${ticker}&apikey=${process.env.TWELVE_DATA_API_KEY}`);
  if (!res.ok) throw new Error(`Twelve Data quote failed: ${res.status}`);
  const data = await res.json();
  if (data.status === "error") throw new Error(data.message);

  return {
    ticker,
    price: +data.close,
    changePct: +data.percent_change,
    volume: +data.volume,
    marketCap: 0, // Not returned by /quote — combine with /statistics endpoint if needed
    peRatio: null,
    dividendYield: null,
    week52High: +data.fifty_two_week?.high || 0,
    week52Low: +data.fifty_two_week?.low || 0,
    source: "twelvedata" as const,
    fetchedAt: new Date().toISOString(),
  };
}
