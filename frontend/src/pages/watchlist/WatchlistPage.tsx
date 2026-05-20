import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Star, Trash2 } from "lucide-react";
import { watchlistApi } from "@/api/watchlist.api";
import { marketApi } from "@/api/market.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PriceChange } from "@/components/shared/PriceChange";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";

export function WatchlistPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [ticker, setTicker] = useState("");
  const [market, setMarket] = useState("US");

  const { data: watchlist = [], isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: watchlistApi.list,
  });

  const tickers = watchlist.map((w) => w.ticker);
  const { data: quotes = [] } = useQuery({
    queryKey: ["quotes", tickers],
    queryFn: () => marketApi.quotes(tickers),
    enabled: tickers.length > 0,
    refetchInterval: 60_000,
  });

  const quoteMap = new Map(quotes.map((q) => [q.ticker, q]));

  const addMutation = useMutation({
    mutationFn: () => watchlistApi.add(ticker.trim().toUpperCase(), market),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["watchlist"] });
      setIsOpen(false);
      setTicker("");
      setMarket("US");
      toast({ title: "Added to watchlist" });
    },
    onError: (e: { response?: { data?: { error?: string } } }) => {
      toast({ title: "Error", description: e.response?.data?.error ?? "Could not add ticker", variant: "destructive" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (t: string) => watchlistApi.remove(t),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["watchlist"] });
      toast({ title: "Removed from watchlist" });
    },
  });

  if (isLoading) return <LoadingSpinner className="h-screen" />;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Watchlist</h1>
          <p className="text-sm text-muted-foreground">{watchlist.length} ticker{watchlist.length !== 1 ? "s" : ""} tracked</p>
        </div>
        <Button onClick={() => setIsOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Ticker
        </Button>
      </div>

      {watchlist.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Your watchlist is empty"
          description="Add tickers from the US or Saudi market to start tracking."
          action={<Button onClick={() => setIsOpen(true)}>Add your first ticker</Button>}
        />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_80px_120px_120px_120px_80px] gap-4 px-4 py-3 bg-muted/50 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            <span>Company</span>
            <span>Market</span>
            <span className="text-right">Price</span>
            <span className="text-right">Change</span>
            <span className="text-right">52W Range</span>
            <span></span>
          </div>

          {watchlist.map((item) => {
            const q = quoteMap.get(item.ticker);
            return (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_80px_120px_120px_120px_80px] gap-4 px-4 py-3 border-t border-border hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/watchlist/${item.ticker}`)}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{item.ticker}</span>
                    <Badge variant="outline" className="text-xs hidden sm:inline-flex">{item.market}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{q?.name ?? "Loading…"}</p>
                </div>
                <Badge variant="outline" className="self-start h-fit text-xs sm:hidden">{item.market}</Badge>
                <span className="hidden md:block text-right self-center font-medium tabular-nums">
                  {q?.price != null ? `${q.currency === "SAR" ? "SAR " : "$"}${q.price.toFixed(2)}` : "—"}
                </span>
                <span className="hidden md:block text-right self-center">
                  <PriceChange value={q?.changePercent ?? null} />
                </span>
                <span className="hidden md:block text-right self-center text-xs text-muted-foreground">
                  {q?.fiftyTwoWeekLow != null && q?.fiftyTwoWeekHigh != null
                    ? `${q.fiftyTwoWeekLow.toFixed(0)} – ${q.fiftyTwoWeekHigh.toFixed(0)}`
                    : "—"}
                </span>
                <div className="hidden md:flex justify-end self-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); removeMutation.mutate(item.ticker); }}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add ticker modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Watchlist</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Market</Label>
              <Select value={market} onValueChange={setMarket}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">US Market (e.g. AAPL, NVDA)</SelectItem>
                  <SelectItem value="SA">Saudi Market (e.g. 2222.SR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticker">Ticker Symbol</Label>
              <Input
                id="ticker"
                placeholder={market === "SA" ? "e.g. 2222.SR" : "e.g. AAPL"}
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && ticker.trim() && addMutation.mutate()}
              />
              {market === "SA" && (
                <p className="text-xs text-muted-foreground">Saudi tickers use the .SR suffix on Yahoo Finance.</p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={() => addMutation.mutate()} disabled={!ticker.trim() || addMutation.isPending}>
                {addMutation.isPending ? "Adding…" : "Add"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
