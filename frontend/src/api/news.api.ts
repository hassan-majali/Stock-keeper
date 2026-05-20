import api from "./client";
import type { NewsArticle } from "../types";

export const newsApi = {
  byTicker: (ticker: string) =>
    api.get<NewsArticle[]>(`/news/ticker/${encodeURIComponent(ticker)}`).then((r) => r.data),
  market: () => api.get<NewsArticle[]>("/news/market").then((r) => r.data),
};
