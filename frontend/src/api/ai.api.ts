import api from "./client";
import type { AiAnalysis, SearchResult } from "../types";

export const aiApi = {
  analyze: (ticker: string) =>
    api.post<AiAnalysis>("/ai/analysis", { ticker }).then((r) => r.data),
  search: (query: string) =>
    api.post<SearchResult[]>("/ai/search", { query }).then((r) => r.data),
};
