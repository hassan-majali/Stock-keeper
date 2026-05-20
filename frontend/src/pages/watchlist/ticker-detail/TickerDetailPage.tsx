import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Trash2 } from "lucide-react";
import { marketApi } from "@/api/market.api";
import { watchlistApi } from "@/api/watchlist.api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PriceChange } from "@/components/shared/PriceChange";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { NewsTab } from "./tabs/NewsTab";
import { AiAnalysisTab } from "./tabs/AiAnalysisTab";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function TickerDetailPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: quote, isLoading } = useQuery({
    queryKey: ["quote", ticker],
    queryFn: () => marketApi.quote(ticker!),
    enabled: !!ticker,
    refetchInterval: 60_000,
  });

  const removeMutation = useMutation({
    mutationFn: () => watchlistApi.remove(ticker!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["watchlist"] });
      toast({ title: "Removed from watchlist" });
      navigate("/watchlist");
    },
  });

  if (isLoading) return <LoadingSpinner className="h-screen" />;

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Back nav */}
      <Button variant="ghost" size="sm" onClick={() => navigate("/watchlist")} className="gap-2 -ml-2">
        <ArrowLeft className="h-4 w-4" /> Back to Watchlist
      </Button>

      {/* Stock header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{ticker}</h1>
            <Badge variant="outline">{quote?.currency === "SAR" ? "Saudi Market" : "US Market"}</Badge>
            {quote?.marketState && (
              <Badge variant={quote.marketState === "REGULAR" ? "success" : "secondary"}>
                {quote.marketState === "REGULAR" ? "Market Open" : "Market Closed"}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5">{quote?.name}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => removeMutation.mutate()}
          className="text-destructive hover:text-destructive shrink-0"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline ml-1">Remove</span>
        </Button>
      </div>

      {/* Price info */}
      {quote && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-lg border border-border p-4">
          <div>
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="text-xl font-bold tabular-nums">
              {quote.price != null ? `${quote.currency === "SAR" ? "SAR " : "$"}${quote.price.toFixed(2)}` : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Change</p>
            <PriceChange value={quote.changePercent} className="text-lg" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">52W High</p>
            <p className="font-semibold">{quote.fiftyTwoWeekHigh?.toFixed(2) ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">52W Low</p>
            <p className="font-semibold">{quote.fiftyTwoWeekLow?.toFixed(2) ?? "—"}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="news">
        <TabsList>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="ai">AI Analysis</TabsTrigger>
        </TabsList>
        <TabsContent value="news" className="mt-4">
          <NewsTab ticker={ticker!} />
        </TabsContent>
        <TabsContent value="ai" className="mt-4">
          <AiAnalysisTab ticker={ticker!} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
