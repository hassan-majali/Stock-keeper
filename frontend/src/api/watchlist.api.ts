import api from "./client";
import type { WatchlistItem } from "../types";

export const watchlistApi = {
  list: () => api.get<WatchlistItem[]>("/watchlist").then((r) => r.data),
  add: (ticker: string, market: string) =>
    api.post<WatchlistItem>("/watchlist", { ticker, market }).then((r) => r.data),
  remove: (ticker: string) => api.delete(`/watchlist/${ticker}`).then((r) => r.data),
};
