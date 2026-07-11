// Reference implementation — server-side Claude API wrapper for AI Insights.
// Never call this from client-side code; keep ANTHROPIC_API_KEY server-only.

interface StockContext {
  ticker: string;
  name: string;
  price: number;
  changePct: number;
  peRatio: number | null;
  dividendYield: number | null;
  week52High: number;
  week52Low: number;
  recentHeadlines?: string[];
}

export async function generateStockSummary(ctx: StockContext): Promise<string> {
  const prompt = `You are a financial analyst assistant embedded in a stock dashboard.
Given this data for ${ctx.name} (${ctx.ticker}):
- Price: $${ctx.price} (${ctx.changePct >= 0 ? "+" : ""}${ctx.changePct}% today)
- P/E ratio: ${ctx.peRatio ?? "n/a"}
- Dividend yield: ${ctx.dividendYield ?? "n/a"}%
- 52-week range: $${ctx.week52Low} - $${ctx.week52High}
${ctx.recentHeadlines?.length ? `- Recent headlines: ${ctx.recentHeadlines.join("; ")}` : ""}

Write a concise 3-4 sentence summary of the stock's current situation for a retail investor.
Be factual and balanced. End with a one-line disclaimer that this is not investment advice.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 400,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const data = await res.json();
  return data.content.find((block: any) => block.type === "text")?.text ?? "";
}

export async function answerNaturalLanguageQuery(question: string, context: StockContext[]): Promise<string> {
  const contextBlock = context
    .map((c) => `${c.ticker}: $${c.price} (${c.changePct >= 0 ? "+" : ""}${c.changePct}%), P/E ${c.peRatio ?? "n/a"}`)
    .join("\n");

  const prompt = `You are a financial data assistant. Using only the data below, answer the user's question.
If the data doesn't contain what's needed, say so rather than guessing.

Market data:
${contextBlock}

Question: "${question}"

Answer in 2-4 sentences. End with a one-line disclaimer that this is not investment advice.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const data = await res.json();
  return data.content.find((block: any) => block.type === "text")?.text ?? "";
}
