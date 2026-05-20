import { Request, Response, NextFunction } from "express";
import { getQuote, getQuotes, getMetalPrices } from "../lib/yahooFinance";

export async function getMultipleQuotes(req: Request, res: Response, next: NextFunction) {
  try {
    const tickersParam = req.query.tickers as string;
    if (!tickersParam) return res.status(400).json({ error: "tickers query param is required" });

    const tickers = tickersParam.split(",").map((t) => t.trim()).filter(Boolean);
    if (tickers.length === 0) return res.status(400).json({ error: "No valid tickers provided" });

    const quotes = await getQuotes(tickers);
    res.json(quotes);
  } catch (e) { next(e); }
}

export async function getSingleQuote(req: Request, res: Response, next: NextFunction) {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const quote = await getQuote(ticker);
    res.json(quote);
  } catch (e) {
    res.status(404).json({ error: `Could not fetch data for ticker: ${req.params.ticker}` });
  }
}

export async function metals(_req: Request, res: Response, next: NextFunction) {
  try {
    const prices = await getMetalPrices();
    res.json(prices);
  } catch (e) { next(e); }
}
