import { getCached, setCache } from "./cache";

const NEWS_TTL_MS = 15 * 60_000;
const BASE_URL = "https://www.alphavantage.co/query";

export interface NewsArticle {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  summary: string;
  sentiment: "Bullish" | "Bearish" | "Neutral" | null;
  sentimentScore: number | null;
}

export async function getNewsForTicker(ticker: string): Promise<NewsArticle[]> {
  const cacheKey = `news:${ticker}`;
  const cached = getCached<NewsArticle[]>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) throw new Error("ALPHA_VANTAGE_API_KEY is not configured");

  const url = `${BASE_URL}?function=NEWS_SENTIMENT&tickers=${encodeURIComponent(ticker)}&limit=20&apikey=${apiKey}`;

  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Alpha Vantage API error: ${response.status}`);

  const data = await response.json() as {
    feed?: Array<{
      title: string;
      url: string;
      source: string;
      time_published: string;
      summary: string;
      overall_sentiment_label?: string;
      overall_sentiment_score?: number;
    }>;
    Information?: string;
    Note?: string;
  };

  if (data.Information || data.Note) {
    // Rate limit hit — return empty rather than crashing
    return [];
  }

  const articles: NewsArticle[] = (data.feed ?? []).map((item) => {
    const label = item.overall_sentiment_label;
    let sentiment: NewsArticle["sentiment"] = "Neutral";
    if (label?.toLowerCase().includes("bullish")) sentiment = "Bullish";
    else if (label?.toLowerCase().includes("bearish")) sentiment = "Bearish";

    return {
      title: item.title,
      url: item.url,
      source: item.source,
      publishedAt: item.time_published,
      summary: item.summary,
      sentiment,
      sentimentScore: item.overall_sentiment_score ?? null,
    };
  });

  setCache(cacheKey, articles, NEWS_TTL_MS);
  return articles;
}

export async function getMarketNews(): Promise<NewsArticle[]> {
  const cacheKey = "news:market";
  const cached = getCached<NewsArticle[]>(cacheKey);
  if (cached) return cached;

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) return [];

  const url = `${BASE_URL}?function=NEWS_SENTIMENT&topics=financial_markets&limit=10&apikey=${apiKey}`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return [];

    const data = await response.json() as { feed?: Array<{
      title: string; url: string; source: string; time_published: string;
      summary: string; overall_sentiment_label?: string; overall_sentiment_score?: number;
    }> };

    const articles: NewsArticle[] = (data.feed ?? []).map((item) => {
      const label = item.overall_sentiment_label;
      let sentiment: NewsArticle["sentiment"] = "Neutral";
      if (label?.toLowerCase().includes("bullish")) sentiment = "Bullish";
      else if (label?.toLowerCase().includes("bearish")) sentiment = "Bearish";

      return {
        title: item.title,
        url: item.url,
        source: item.source,
        publishedAt: item.time_published,
        summary: item.summary,
        sentiment,
        sentimentScore: item.overall_sentiment_score ?? null,
      };
    });

    setCache(cacheKey, articles, NEWS_TTL_MS);
    return articles;
  } catch {
    return [];
  }
}
