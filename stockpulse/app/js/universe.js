// Stock universe for the StockPulse demo.
// Base prices/metadata are illustrative starting points for the simulated price engine —
// live chart/news/index data on screen comes from the embedded TradingView widgets instead.

const UNIVERSE = [
  { ticker: "AAPL", name: "Apple Inc.", sector: "Technology", exchange: "NASDAQ", basePrice: 227.50, marketCap: "3.45T", pe: 34.2, div: 0.44 },
  { ticker: "MSFT", name: "Microsoft Corporation", sector: "Technology", exchange: "NASDAQ", basePrice: 441.20, marketCap: "3.28T", pe: 36.5, div: 0.72 },
  { ticker: "GOOGL", name: "Alphabet Inc.", sector: "Communication Services", exchange: "NASDAQ", basePrice: 178.40, marketCap: "2.19T", pe: 25.8, div: 0.44 },
  { ticker: "AMZN", name: "Amazon.com Inc.", sector: "Consumer Discretionary", exchange: "NASDAQ", basePrice: 198.70, marketCap: "2.07T", pe: 41.3, div: 0 },
  { ticker: "NVDA", name: "NVIDIA Corporation", sector: "Technology", exchange: "NASDAQ", basePrice: 132.60, marketCap: "3.26T", pe: 55.1, div: 0.03 },
  { ticker: "META", name: "Meta Platforms Inc.", sector: "Communication Services", exchange: "NASDAQ", basePrice: 592.10, marketCap: "1.51T", pe: 27.6, div: 0.35 },
  { ticker: "TSLA", name: "Tesla Inc.", sector: "Consumer Discretionary", exchange: "NASDAQ", basePrice: 251.30, marketCap: "805B", pe: 96.4, div: 0 },
  { ticker: "JPM", name: "JPMorgan Chase & Co.", sector: "Financials", exchange: "NYSE", basePrice: 218.90, marketCap: "622B", pe: 12.4, div: 2.1 },
  { ticker: "V", name: "Visa Inc.", sector: "Financials", exchange: "NYSE", basePrice: 312.40, marketCap: "645B", pe: 31.2, div: 0.7 },
  { ticker: "WMT", name: "Walmart Inc.", sector: "Consumer Staples", exchange: "NYSE", basePrice: 92.30, marketCap: "745B", pe: 38.9, div: 0.98 },
  { ticker: "NFLX", name: "Netflix Inc.", sector: "Communication Services", exchange: "NASDAQ", basePrice: 890.50, marketCap: "382B", pe: 45.6, div: 0 },
  { ticker: "DIS", name: "The Walt Disney Company", sector: "Communication Services", exchange: "NYSE", basePrice: 112.80, marketCap: "205B", pe: 22.1, div: 0.85 },
];

const EXCHANGES = [
  { name: "NYSE", city: "New York", tz: "America/New_York", open: 9.5, close: 16 },
  { name: "NASDAQ", city: "New York", tz: "America/New_York", open: 9.5, close: 16 },
  { name: "LSE", city: "London", tz: "Europe/London", open: 8, close: 16.5 },
  { name: "NSE (India)", city: "Mumbai", tz: "Asia/Kolkata", open: 9.25, close: 15.5 },
  { name: "TSE", city: "Tokyo", tz: "Asia/Tokyo", open: 9, close: 15 },
];
