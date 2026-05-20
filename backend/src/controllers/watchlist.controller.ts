import { Request, Response, NextFunction } from "express";
import prisma from "../prisma";

export async function listWatchlist(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await prisma.watchlistItem.findMany({
      where: { userId: req.user!.userId },
      orderBy: { addedAt: "desc" },
    });
    res.json(items);
  } catch (e) { next(e); }
}

export async function addToWatchlist(req: Request, res: Response, next: NextFunction) {
  try {
    const { ticker, market } = req.body;
    if (!ticker || !market) return res.status(400).json({ error: "ticker and market are required" });
    if (!["US", "SA"].includes(market)) return res.status(400).json({ error: "market must be US or SA" });

    const item = await prisma.watchlistItem.create({
      data: { userId: req.user!.userId, ticker: ticker.toUpperCase(), market },
    });
    res.status(201).json(item);
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2002") {
      return res.status(409).json({ error: "Ticker already in watchlist" });
    }
    next(e);
  }
}

export async function removeFromWatchlist(req: Request, res: Response, next: NextFunction) {
  try {
    const ticker = req.params.ticker.toUpperCase();
    const deleted = await prisma.watchlistItem.deleteMany({
      where: { userId: req.user!.userId, ticker },
    });
    if (deleted.count === 0) return res.status(404).json({ error: "Ticker not found in watchlist" });
    res.json({ message: "Removed from watchlist" });
  } catch (e) { next(e); }
}
