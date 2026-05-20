import yahooFinance from "yahoo-finance2";
import { getCached, setCache } from "./cache";

const QUOTE_TTL_MS = 60_000;
const METALS_TTL_MS = 5 * 60_000;
const HISTORICAL_TTL_MS = 10 * 60_000;

const TROY_OUNCE_TO_GRAMS = 31.1035;

export interface StockQuote {
  ticker: string;
  name: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  volume: number | null;
  marketCap: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  currency: string | null;
  marketState: string | null;
}

export interface MetalPrice {
  metal: "GOLD" | "SILVER";
  pricePerOunce: number;
  pricePerGram: number;
  change: number | null;
  changePercent: number | null;
}

export async function getQuote(ticker: string): Promise<StockQuote> {
  const cacheKey = `quote:${ticker}`;
  const cached = getCached<StockQuote>(cacheKey);
  if (cached) return cached;

  const result = await yahooFinance.quote(ticker, {}, { validateResult: false });

  const quote: StockQuote = {
    ticker,
    name: result.longName ?? result.shortName ?? ticker,
    price: result.regularMarketPrice ?? null,
    change: result.regularMarketChange ?? null,
    changePercent: result.regularMarketChangePercent ?? null,
    volume: result.regularMarketVolume ?? null,
    marketCap: result.marketCap ?? null,
    fiftyTwoWeekHigh: result.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: result.fiftyTwoWeekLow ?? null,
    currency: result.currency ?? null,
    marketState: result.marketState ?? null,
  };

  setCache(cacheKey, quote, QUOTE_TTL_MS);
  return quote;
}

export async function getQuotes(tickers: string[]): Promise<StockQuote[]> {
  const results = await Promise.allSettled(tickers.map((t) => getQuote(t)));
  return results
    .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === "fulfilled")
    .map((r) => r.value);
}

export async function getMetalPrices(): Promise<MetalPrice[]> {
  const cacheKey = "metals";
  const cached = getCached<MetalPrice[]>(cacheKey);
  if (cached) return cached;

  const [goldResult, silverResult] = await Promise.allSettled([
    yahooFinance.quote("GC=F", {}, { validateResult: false }),
    yahooFinance.quote("SI=F", {}, { validateResult: false }),
  ]);

  const metals: MetalPrice[] = [];

  if (goldResult.status === "fulfilled") {
    const g = goldResult.value;
    const pricePerOunce = g.regularMarketPrice ?? 0;
    metals.push({
      metal: "GOLD",
      pricePerOunce,
      pricePerGram: pricePerOunce / TROY_OUNCE_TO_GRAMS,
      change: g.regularMarketChange ?? null,
      changePercent: g.regularMarketChangePercent ?? null,
    });
  }

  if (silverResult.status === "fulfilled") {
    const s = silverResult.value;
    const pricePerOunce = s.regularMarketPrice ?? 0;
    metals.push({
      metal: "SILVER",
      pricePerOunce,
      pricePerGram: pricePerOunce / TROY_OUNCE_TO_GRAMS,
      change: s.regularMarketChange ?? null,
      changePercent: s.regularMarketChangePercent ?? null,
    });
  }

  setCache(cacheKey, metals, METALS_TTL_MS);
  return metals;
}

export async function getHistoricalPrice(ticker: string, daysAgo: number): Promise<number | null> {
  const cacheKey = `historical:${ticker}:${daysAgo}`;
  const cached = getCached<number | null>(cacheKey);
  if (cached !== null) return cached;

  try {
    const period1 = new Date();
    period1.setDate(period1.getDate() - daysAgo - 5); // buffer for weekends/holidays
    const period2 = new Date();
    period2.setDate(period2.getDate() - daysAgo);

    const history = await yahooFinance.historical(ticker, {
      period1: period1.toISOString().split("T")[0],
      period2: period2.toISOString().split("T")[0],
      interval: "1d",
    });

    const price = history.length > 0 ? history[history.length - 1].close : null;
    setCache(cacheKey, price, HISTORICAL_TTL_MS);
    return price;
  } catch {
    return null;
  }
}
