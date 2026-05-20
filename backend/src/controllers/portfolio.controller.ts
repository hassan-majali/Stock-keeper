import { Request, Response, NextFunction } from "express";
import prisma from "../prisma";
import { getQuotes, getMetalPrices, getHistoricalPrice } from "../lib/yahooFinance";

export async function listStocks(req: Request, res: Response, next: NextFunction) {
  try {
    const stocks = await prisma.portfolioStock.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(stocks);
  } catch (e) { next(e); }
}

export async function addStock(req: Request, res: Response, next: NextFunction) {
  try {
    const { ticker, market, qty, buyPrice, buyDate, notes } = req.body;
    if (!ticker || !market || qty == null || buyPrice == null) {
      return res.status(400).json({ error: "ticker, market, qty, and buyPrice are required" });
    }
    const stock = await prisma.portfolioStock.create({
      data: {
        userId: req.user!.userId,
        ticker: ticker.toUpperCase(),
        market,
        qty: Number(qty),
        buyPrice: Number(buyPrice),
        buyDate: buyDate ? new Date(buyDate) : null,
        notes: notes ?? null,
      },
    });
    res.status(201).json(stock);
  } catch (e) { next(e); }
}

export async function updateStock(req: Request, res: Response, next: NextFunction) {
  try {
    const { qty, buyPrice, buyDate, notes } = req.body;
    const data: Record<string, unknown> = {};
    if (qty != null) data.qty = Number(qty);
    if (buyPrice != null) data.buyPrice = Number(buyPrice);
    if (buyDate !== undefined) data.buyDate = buyDate ? new Date(buyDate) : null;
    if (notes !== undefined) data.notes = notes;

    const stock = await prisma.portfolioStock.update({
      where: { id: req.params.id, userId: req.user!.userId },
      data,
    });
    res.json(stock);
  } catch (e) { next(e); }
}

export async function removeStock(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.portfolioStock.delete({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    res.json({ message: "Removed" });
  } catch (e) { next(e); }
}

export async function listPrecious(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await prisma.portfolioPrecious.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(items);
  } catch (e) { next(e); }
}

export async function addPrecious(req: Request, res: Response, next: NextFunction) {
  try {
    const { metal, grams, buyPrice, buyDate, notes } = req.body;
    if (!metal || grams == null || buyPrice == null) {
      return res.status(400).json({ error: "metal, grams, and buyPrice are required" });
    }
    if (!["GOLD", "SILVER"].includes(metal)) {
      return res.status(400).json({ error: "metal must be GOLD or SILVER" });
    }
    const item = await prisma.portfolioPrecious.create({
      data: {
        userId: req.user!.userId,
        metal,
        grams: Number(grams),
        buyPrice: Number(buyPrice),
        buyDate: buyDate ? new Date(buyDate) : null,
        notes: notes ?? null,
      },
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function updatePrecious(req: Request, res: Response, next: NextFunction) {
  try {
    const { grams, buyPrice, buyDate, notes } = req.body;
    const data: Record<string, unknown> = {};
    if (grams != null) data.grams = Number(grams);
    if (buyPrice != null) data.buyPrice = Number(buyPrice);
    if (buyDate !== undefined) data.buyDate = buyDate ? new Date(buyDate) : null;
    if (notes !== undefined) data.notes = notes;

    const item = await prisma.portfolioPrecious.update({
      where: { id: req.params.id, userId: req.user!.userId },
      data,
    });
    res.json(item);
  } catch (e) { next(e); }
}

export async function removePrecious(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.portfolioPrecious.delete({
      where: { id: req.params.id, userId: req.user!.userId },
    });
    res.json({ message: "Removed" });
  } catch (e) { next(e); }
}

export async function getPortfolioPnl(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;

    const [stocks, precious] = await Promise.all([
      prisma.portfolioStock.findMany({ where: { userId } }),
      prisma.portfolioPrecious.findMany({ where: { userId } }),
    ]);

    const tickers = [...new Set(stocks.map((s) => s.ticker))];
    const [quotes, metalPrices] = await Promise.all([
      tickers.length > 0 ? getQuotes(tickers) : Promise.resolve([]),
      getMetalPrices(),
    ]);

    const quoteMap = new Map(quotes.map((q) => [q.ticker, q]));
    const goldPrice = metalPrices.find((m) => m.metal === "GOLD");
    const silverPrice = metalPrices.find((m) => m.metal === "SILVER");

    // Period days: today (1), week (7), month (30), year (365)
    const periods = { today: 1, week: 7, month: 30, year: 365 };
    const periodPnl: Record<string, number> = { today: 0, week: 0, month: 0, year: 0 };
    let totalCurrentValue = 0;
    let totalCostBasis = 0;

    const stockDetails = stocks.map((s) => {
      const q = quoteMap.get(s.ticker);
      const currentPrice = q?.price ?? s.buyPrice;
      const currentValue = currentPrice * s.qty;
      const costBasis = s.buyPrice * s.qty;
      const totalPnl = currentValue - costBasis;
      const totalPnlPct = costBasis > 0 ? (totalPnl / costBasis) * 100 : 0;

      // Today's P&L from intraday change
      const todayChange = q?.changePercent != null ? (q.changePercent / 100) * currentValue : 0;

      totalCurrentValue += currentValue;
      totalCostBasis += costBasis;
      periodPnl.today += todayChange;

      return {
        ...s,
        currentPrice,
        currentValue,
        costBasis,
        totalPnl,
        totalPnlPct,
      };
    });

    const preciousDetails = precious.map((p) => {
      const metalData = p.metal === "GOLD" ? goldPrice : silverPrice;
      const currentPricePerGram = metalData?.pricePerGram ?? p.buyPrice;
      const currentValue = currentPricePerGram * p.grams;
      const costBasis = p.buyPrice * p.grams;
      const totalPnl = currentValue - costBasis;
      const totalPnlPct = costBasis > 0 ? (totalPnl / costBasis) * 100 : 0;

      const todayChange = metalData?.changePercent != null
        ? (metalData.changePercent / 100) * currentValue
        : 0;

      totalCurrentValue += currentValue;
      totalCostBasis += costBasis;
      periodPnl.today += todayChange;

      return {
        ...p,
        currentPricePerGram,
        currentValue,
        costBasis,
        totalPnl,
        totalPnlPct,
      };
    });

    // For week/month/year, fetch historical prices for stocks
    for (const daysLabel of ["week", "month", "year"] as const) {
      const days = periods[daysLabel];
      let periodValue = 0;

      for (const s of stocks) {
        const historicalPrice = await getHistoricalPrice(s.ticker, days);
        const currentPrice = quoteMap.get(s.ticker)?.price ?? s.buyPrice;
        const refPrice = historicalPrice ?? s.buyPrice;
        periodValue += (currentPrice - refPrice) * s.qty;
      }

      // Precious metals: use intraday change scaled as approximation for longer periods
      for (const p of precious) {
        const metalData = p.metal === "GOLD" ? goldPrice : silverPrice;
        if (metalData?.changePercent != null) {
          const currentValue = metalData.pricePerGram * p.grams;
          // Rough approximation using intraday % scaled
          periodValue += (metalData.changePercent / 100) * currentValue * (days / 1);
        }
      }

      periodPnl[daysLabel] = periodValue;
    }

    const totalPnl = totalCurrentValue - totalCostBasis;
    const totalPnlPct = totalCostBasis > 0 ? (totalPnl / totalCostBasis) * 100 : 0;

    res.json({
      totalCurrentValue,
      totalCostBasis,
      totalPnl,
      totalPnlPct,
      periodPnl,
      stocks: stockDetails,
      precious: preciousDetails,
    });
  } catch (e) { next(e); }
}
