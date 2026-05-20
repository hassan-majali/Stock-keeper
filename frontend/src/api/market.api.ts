import api from "./client";
import type { StockQuote, MetalPrice } from "../types";

export const marketApi = {
  quotes: (tickers: string[]) =>
    api.get<StockQuote[]>(`/market/quotes?tickers=${tickers.join(",")}`).then((r) => r.data),
  quote: (ticker: string) =>
    api.get<StockQuote>(`/market/${encodeURIComponent(ticker)}`).then((r) => r.data),
  metals: () => api.get<MetalPrice[]>("/market/metals").then((r) => r.data),
};
