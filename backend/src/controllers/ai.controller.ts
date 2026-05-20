import { Request, Response, NextFunction } from "express";
import { analyzeStock } from "../lib/claude";
import { searchStocks } from "../lib/claude";
import { getQuote } from "../lib/yahooFinance";

export async function analysis(req: Request, res: Response, next: NextFunction) {
  try {
    const { ticker } = req.body;
    if (!ticker) return res.status(400).json({ error: "ticker is required" });

    let price = null, changePercent = null, high = null, low = null;
    try {
      const quote = await getQuote(ticker.toUpperCase());
      price = quote.price;
      changePercent = quote.changePercent;
      high = quote.fiftyTwoWeekHigh;
      low = quote.fiftyTwoWeekLow;
    } catch {
      // proceed without live data
    }

    const result = await analyzeStock(ticker.toUpperCase(), price, changePercent, high, low);
    res.json(result);
  } catch (e) { next(e); }
}

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const { query } = req.body;
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return res.status(400).json({ error: "query is required" });
    }
    const results = await searchStocks(query.trim());
    res.json(results);
  } catch (e) { next(e); }
}
