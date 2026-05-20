// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

// ── Watchlist ─────────────────────────────────────────────────────────────────
export interface WatchlistItem {
  id: string;
  userId: string;
  ticker: string;
  market: "US" | "SA";
  addedAt: string;
}

// ── Market ────────────────────────────────────────────────────────────────────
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

// ── News ──────────────────────────────────────────────────────────────────────
export interface NewsArticle {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  summary: string;
  sentiment: "Bullish" | "Bearish" | "Neutral" | null;
  sentimentScore: number | null;
}

// ── AI ────────────────────────────────────────────────────────────────────────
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

// ── Portfolio ─────────────────────────────────────────────────────────────────
export interface PortfolioStock {
  id: string;
  userId: string;
  ticker: string;
  market: "US" | "SA";
  qty: number;
  buyPrice: number;
  buyDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioPrecious {
  id: string;
  userId: string;
  metal: "GOLD" | "SILVER";
  grams: number;
  buyPrice: number;
  buyDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioStockDetail extends PortfolioStock {
  currentPrice: number;
  currentValue: number;
  costBasis: number;
  totalPnl: number;
  totalPnlPct: number;
}

export interface PortfolioPreciousDetail extends PortfolioPrecious {
  currentPricePerGram: number;
  currentValue: number;
  costBasis: number;
  totalPnl: number;
  totalPnlPct: number;
}

export interface PortfolioPnl {
  totalCurrentValue: number;
  totalCostBasis: number;
  totalPnl: number;
  totalPnlPct: number;
  periodPnl: { today: number; week: number; month: number; year: number };
  stocks: PortfolioStockDetail[];
  precious: PortfolioPreciousDetail[];
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export interface DashboardSummary {
  portfolio: {
    totalValue: number;
    totalCostBasis: number;
    totalPnl: number;
    todayPnl: number;
    todayPnlPct: number;
  };
  movers: Array<{
    ticker: string;
    name: string;
    price: number | null;
    changePercent: number | null;
  }>;
  news: NewsArticle[];
  metalPrices: MetalPrice[];
}
