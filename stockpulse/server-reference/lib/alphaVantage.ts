// Reference implementation — Alpha Vantage REST integration.
// Docs: https://www.alphavantage.co/documentation/
// Free tier: 5 requests/minute, 500/day — cache aggressively (see lib/marketData.ts).
// Requires ALPHA_VANTAGE_API_KEY as a server-only environment variable.

const BASE_URL = "https://www.alphavantage.co/query";

const INTERVAL_FUNCTION: Record<string, string> = {
  "1D": "TIME_SERIES_INTRADAY",
  "1W": "TIME_SERIES_DAILY",
  "1M": "TIME_SERIES_DAILY",
  "6M": "TIME_SERIES_DAILY",
  "1Y": "TIME_SERIES_WEEKLY",
  "5Y": "TIME_SERIES_MONTHLY",
};

export async function getCandlesFromAlphaVantage(ticker: string, interval: keyof typeof INTERVAL_FUNCTION) {
  const fn = INTERVAL_FUNCTION[interval];
  const extra = fn === "TIME_SERIES_INTRADAY" ? "&interval=15min" : "";
  const url = `${BASE_URL}?function=${fn}&symbol=${ticker}${extra}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Alpha Vantage candles failed: ${res.status}`);
  const data = await res.json();

  const seriesKey = Object.keys(data).find((k) => k.toLowerCase().includes("time series"));
  if (!seriesKey) throw new Error(`Alpha Vantage returned no series for ${ticker} (rate limited?)`);

  const series = data[seriesKey];
  return Object.entries(series)
    .map(([date, ohlc]: [string, any]) => ({
      date,
      open: +ohlc["1. open"],
      high: +ohlc["2. high"],
      low: +ohlc["3. low"],
      close: +ohlc["4. close"],
      volume: +ohlc["5. volume"],
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getFundamentalsFromAlphaVantage(ticker: string) {
  const url = `${BASE_URL}?function=OVERVIEW&symbol=${ticker}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Alpha Vantage overview failed: ${res.status}`);
  const data = await res.json();

  return {
    ticker,
    peRatio: data.PERatio ? +data.PERatio : null,
    dividendYield: data.DividendYield ? +data.DividendYield * 100 : null,
    eps: data.EPS ? +data.EPS : null,
    revenueTTM: data.RevenueTTM ? +data.RevenueTTM : null,
    profitMargin: data.ProfitMargin ? +data.ProfitMargin * 100 : null,
    week52High: data["52WeekHigh"] ? +data["52WeekHigh"] : null,
    week52Low: data["52WeekLow"] ? +data["52WeekLow"] : null,
    analystTargetPrice: data.AnalystTargetPrice ? +data.AnalystTargetPrice : null,
  };
}
