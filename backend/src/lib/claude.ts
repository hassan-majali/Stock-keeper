import Anthropic from "@anthropic-ai/sdk";
import { getCached, setCache } from "./cache";

const AI_ANALYSIS_TTL_MS = 30 * 60_000;
const MODEL = "claude-sonnet-4-6";

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured");
  return new Anthropic({ apiKey });
}

export interface AiAnalysis {
  shortTerm: string;
  longTerm: string;
  recommendation: "BUY" | "SELL" | "HOLD";
  confidence: "High" | "Medium" | "Low";
  reasoning: string;
  disclaimer: string;
}

export interface SearchResult {
  ticker: string;
  name: string;
  market: "US" | "SA";
  description: string;
}

export async function analyzeStock(
  ticker: string,
  price: number | null,
  changePercent: number | null,
  fiftyTwoWeekHigh: number | null,
  fiftyTwoWeekLow: number | null
): Promise<AiAnalysis> {
  const cacheKey = `ai:analysis:${ticker}`;
  const cached = getCached<AiAnalysis>(cacheKey);
  if (cached) return cached;

  const client = getClient();

  const priceInfo = price != null
    ? `Current price: ${price}. Intraday change: ${changePercent?.toFixed(2) ?? "N/A"}%. 52-week range: ${fiftyTwoWeekLow ?? "N/A"} – ${fiftyTwoWeekHigh ?? "N/A"}.`
    : "Price data unavailable.";

  const prompt = `Analyze the stock ticker ${ticker}. ${priceInfo}

Provide a frank financial analysis. Respond in JSON only — no markdown, no prose outside the JSON.

Return exactly this structure:
{
  "shortTerm": "1-3 month outlook paragraph",
  "longTerm": "1-2 year outlook paragraph",
  "recommendation": "BUY" | "SELL" | "HOLD",
  "confidence": "High" | "Medium" | "Low",
  "reasoning": "2-3 sentence rationale for the recommendation",
  "disclaimer": "one-sentence risk disclaimer"
}`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
    system:
      "You are a frank financial analyst. Give direct buy/sell/hold recommendations with clear reasoning. Return JSON only — no markdown fences, no preamble.",
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";

  let analysis: AiAnalysis;
  try {
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    analysis = JSON.parse(cleaned) as AiAnalysis;
  } catch {
    analysis = {
      shortTerm: text,
      longTerm: "Unable to parse structured response.",
      recommendation: "HOLD",
      confidence: "Low",
      reasoning: "Analysis could not be fully structured.",
      disclaimer: "This is not financial advice. Do your own research.",
    };
  }

  setCache(cacheKey, analysis, AI_ANALYSIS_TTL_MS);
  return analysis;
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  const client = getClient();

  const prompt = `User query: "${query}"

Return a JSON array of up to 10 real stock tickers that match this description. Each item must have:
- ticker: the stock symbol (include .SR suffix for Saudi tickers)
- name: company full name
- market: "US" or "SA" (Saudi Tadawul)
- description: one sentence about why this company matches the query

Return JSON array only — no markdown, no preamble. Example format:
[{"ticker":"NVDA","name":"NVIDIA Corporation","market":"US","description":"Leading AI chip manufacturer dominating the GPU market."}]`;

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
      system:
        "You are a stock market research assistant. Return only valid, real publicly-traded companies. Return JSON array only — no markdown, no extra text.",
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "[]";
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(cleaned) as SearchResult[];
  } catch {
    return [];
  }
}
