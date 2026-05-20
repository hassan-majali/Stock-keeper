import api from "./client";
import type { PortfolioStock, PortfolioPrecious, PortfolioPnl } from "../types";

export const portfolioApi = {
  listStocks: () => api.get<PortfolioStock[]>("/portfolio/stocks").then((r) => r.data),
  addStock: (data: { ticker: string; market: string; qty: number; buyPrice: number; buyDate?: string; notes?: string }) =>
    api.post<PortfolioStock>("/portfolio/stocks", data).then((r) => r.data),
  updateStock: (id: string, data: Partial<{ qty: number; buyPrice: number; buyDate: string; notes: string }>) =>
    api.put<PortfolioStock>(`/portfolio/stocks/${id}`, data).then((r) => r.data),
  removeStock: (id: string) => api.delete(`/portfolio/stocks/${id}`).then((r) => r.data),

  listPrecious: () => api.get<PortfolioPrecious[]>("/portfolio/precious").then((r) => r.data),
  addPrecious: (data: { metal: string; grams: number; buyPrice: number; buyDate?: string; notes?: string }) =>
    api.post<PortfolioPrecious>("/portfolio/precious", data).then((r) => r.data),
  updatePrecious: (id: string, data: Partial<{ grams: number; buyPrice: number; buyDate: string; notes: string }>) =>
    api.put<PortfolioPrecious>(`/portfolio/precious/${id}`, data).then((r) => r.data),
  removePrecious: (id: string) => api.delete(`/portfolio/precious/${id}`).then((r) => r.data),

  pnl: () => api.get<PortfolioPnl>("/portfolio/pnl").then((r) => r.data),
};
