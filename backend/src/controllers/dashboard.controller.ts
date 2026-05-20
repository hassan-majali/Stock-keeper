import { Request, Response, NextFunction } from "express";
import prisma from "../prisma";
import { getQuotes, getMetalPrices } from "../lib/yahooFinance";
import { getMarketNews } from "../lib/alphaVantage";

export async function summary(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;

    const [watchlist, stocks, precious, news] = await Promise.all([
      prisma.watchlistItem.findMany({ where: { userId } }),
      prisma.portfolioStock.findMany({ where: { userId } }),
      prisma.portfolioPrecious.findMany({ where: { userId } }),
      getMarketNews(),
    ]);

    const watchlistTickers = watchlist.map((w) => w.ticker);
    const stockTickers = [...new Set(stocks.map((s) => s.ticker))];
    const allTickers = [...new Set([...watchlistTickers, ...stockTickers])];

    const [quotes, metalPrices] = await Promise.all([
      allTickers.length > 0 ? getQuotes(allTickers) : Promise.resolve([]),
      getMetalPrices(),
    ]);

    const quoteMap = new Map(quotes.map((q) => [q.ticker, q]));

    // Portfolio summary
    let totalValue = 0;
    let totalCostBasis = 0;
    let todayPnl = 0;

    for (const s of stocks) {
      const q = quoteMap.get(s.ticker);
      const price = q?.price ?? s.buyPrice;
      const value = price * s.qty;
      totalValue += value;
      totalCostBasis += s.buyPrice * s.qty;
      if (q?.changePercent != null) todayPnl += (q.changePercent / 100) * value;
    }

    const goldPrice = metalPrices.find((m) => m.metal === "GOLD");
    const silverPrice = metalPrices.find((m) => m.metal === "SILVER");

    for (const p of precious) {
      const metalData = p.metal === "GOLD" ? goldPrice : silverPrice;
      const pricePerGram = metalData?.pricePerGram ?? p.buyPrice;
      const value = pricePerGram * p.grams;
      totalValue += value;
      totalCostBasis += p.buyPrice * p.grams;
      if (metalData?.changePercent != null) {
        todayPnl += (metalData.changePercent / 100) * value;
      }
    }

    const totalPnl = totalValue - totalCostBasis;

    // Watchlist movers
    const movers = watchlistTickers
      .map((ticker) => {
        const q = quoteMap.get(ticker);
        return q ? { ticker, name: q.name, price: q.price, changePercent: q.changePercent } : null;
      })
      .filter(Boolean)
      .sort((a, b) => Math.abs(b!.changePercent ?? 0) - Math.abs(a!.changePercent ?? 0))
      .slice(0, 6);

    res.json({
      portfolio: {
        totalValue,
        totalCostBasis,
        totalPnl,
        todayPnl,
        todayPnlPct: totalValue > 0 ? (todayPnl / totalValue) * 100 : 0,
      },
      movers,
      news: news.slice(0, 5),
      metalPrices,
    });
  } catch (e) { next(e); }
}
