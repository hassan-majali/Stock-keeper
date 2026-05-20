import { Request, Response, NextFunction } from "express";
import { getNewsForTicker, getMarketNews } from "../lib/alphaVantage";

export async function newsByTicker(req: Request, res: Response, next: NextFunction) {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const articles = await getNewsForTicker(ticker);
    res.json(articles);
  } catch (e) { next(e); }
}

export async function marketNews(_req: Request, res: Response, next: NextFunction) {
  try {
    const articles = await getMarketNews();
    res.json(articles);
  } catch (e) { next(e); }
}
