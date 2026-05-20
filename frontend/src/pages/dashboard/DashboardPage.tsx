import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Newspaper, BarChart3, Coins } from "lucide-react";
import { dashboardApi } from "@/api/dashboard.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PriceChange } from "@/components/shared/PriceChange";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { formatDistanceToNow } from "date-fns";

function formatCurrency(value: number, decimals = 2) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

function formatNewsDate(raw: string): string {
  try {
    // Alpha Vantage format: "20241215T143000"
    const formatted = raw.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, "$1-$2-$3T$4:$5:$6");
    return formatDistanceToNow(new Date(formatted), { addSuffix: true });
  } catch {
    return raw;
  }
}

export function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardApi.summary,
    refetchInterval: 60_000,
  });

  if (isLoading) return <LoadingSpinner className="h-screen" />;

  const portfolio = data?.portfolio;
  const movers = data?.movers ?? [];
  const news = data?.news ?? [];
  const metals = data?.metalPrices ?? [];

  const gainers = movers.filter((m) => (m?.changePercent ?? 0) > 0).slice(0, 3);
  const losers = movers.filter((m) => (m?.changePercent ?? 0) < 0).slice(0, 3);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      {/* Portfolio summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Portfolio Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{portfolio ? formatCurrency(portfolio.totalValue) : "—"}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {portfolio ? <PriceChange value={portfolio.todayPnl} suffix="" showIcon /> : "—"}
            </div>
            {portfolio && <PriceChange value={portfolio.todayPnlPct} className="text-sm mt-1" />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {portfolio ? <PriceChange value={portfolio.totalPnl} suffix="" showIcon /> : "—"}
            </div>
          </CardContent>
        </Card>

        {metals.map((m) => (
          <Card key={m.metal}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Coins className="h-3.5 w-3.5" />
                {m.metal === "GOLD" ? "Gold / gram" : "Silver / gram"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">${m.pricePerGram.toFixed(2)}</div>
              <PriceChange value={m.changePercent} className="text-sm mt-1" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Movers + News */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top movers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              Watchlist Movers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {movers.length === 0 && (
              <p className="text-sm text-muted-foreground">Add stocks to your watchlist to see movers.</p>
            )}
            {gainers.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-emerald-500 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Top Gainers
                </p>
                {gainers.map((m) => m && (
                  <div key={m.ticker} className="flex items-center justify-between py-1.5">
                    <div>
                      <span className="font-semibold text-sm">{m.ticker}</span>
                      <span className="ml-2 text-xs text-muted-foreground truncate max-w-[120px] inline-block">{m.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{m.price != null ? `$${m.price.toFixed(2)}` : "—"}</div>
                      <PriceChange value={m.changePercent} className="text-xs" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {losers.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-red-500 flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" /> Top Losers
                </p>
                {losers.map((m) => m && (
                  <div key={m.ticker} className="flex items-center justify-between py-1.5">
                    <div>
                      <span className="font-semibold text-sm">{m.ticker}</span>
                      <span className="ml-2 text-xs text-muted-foreground truncate max-w-[120px] inline-block">{m.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{m.price != null ? `$${m.price.toFixed(2)}` : "—"}</div>
                      <PriceChange value={m.changePercent} className="text-xs" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Market news */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Newspaper className="h-4 w-4 text-primary" />
              Market News
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {news.length === 0 && (
              <p className="text-sm text-muted-foreground">News unavailable — configure ALPHA_VANTAGE_API_KEY.</p>
            )}
            {news.map((article, i) => (
              <a key={i} href={article.url} target="_blank" rel="noopener noreferrer" className="block group">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium group-hover:text-primary line-clamp-2 transition-colors">
                    {article.title}
                  </p>
                  {article.sentiment && (
                    <Badge variant={article.sentiment === "Bullish" ? "bullish" : article.sentiment === "Bearish" ? "bearish" : "neutral"} className="shrink-0">
                      {article.sentiment}
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{article.source} · {formatNewsDate(article.publishedAt)}</p>
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
