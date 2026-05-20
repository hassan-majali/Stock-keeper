import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, BriefcaseBusiness, Coins } from "lucide-react";
import { portfolioApi } from "@/api/portfolio.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { PriceChange } from "@/components/shared/PriceChange";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";

function formatUSD(v: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(v);
}

type PnlPeriod = "today" | "week" | "month" | "year";

export function PortfolioPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [addStockOpen, setAddStockOpen] = useState(false);
  const [addPreciousOpen, setAddPreciousOpen] = useState(false);
  const [period, setPeriod] = useState<PnlPeriod>("today");

  // Stock form state
  const [sTicker, setSTicke] = useState("");
  const [sMarket, setSMarket] = useState("US");
  const [sQty, setSQty] = useState("");
  const [sBuyPrice, setSBuyPrice] = useState("");
  const [sBuyDate, setSBuyDate] = useState("");

  // Precious form state
  const [pMetal, setPMetal] = useState("GOLD");
  const [pGrams, setPGrams] = useState("");
  const [pBuyPrice, setPBuyPrice] = useState("");
  const [pBuyDate, setPBuyDate] = useState("");

  const { data: pnl, isLoading } = useQuery({
    queryKey: ["portfolio-pnl"],
    queryFn: portfolioApi.pnl,
    refetchInterval: 60_000,
  });

  const addStockMutation = useMutation({
    mutationFn: () => portfolioApi.addStock({
      ticker: sTicker.trim().toUpperCase(),
      market: sMarket,
      qty: Number(sQty),
      buyPrice: Number(sBuyPrice),
      ...(sBuyDate ? { buyDate: sBuyDate } : {}),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["portfolio-pnl"] });
      setAddStockOpen(false);
      setSTicke(""); setSQty(""); setSBuyPrice(""); setSBuyDate("");
      toast({ title: "Stock position added" });
    },
    onError: () => toast({ title: "Error adding stock", variant: "destructive" }),
  });

  const removeStockMutation = useMutation({
    mutationFn: (id: string) => portfolioApi.removeStock(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["portfolio-pnl"] }); toast({ title: "Position removed" }); },
  });

  const addPreciousMutation = useMutation({
    mutationFn: () => portfolioApi.addPrecious({
      metal: pMetal,
      grams: Number(pGrams),
      buyPrice: Number(pBuyPrice),
      ...(pBuyDate ? { buyDate: pBuyDate } : {}),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["portfolio-pnl"] });
      setAddPreciousOpen(false);
      setPGrams(""); setPBuyPrice(""); setPBuyDate("");
      toast({ title: "Precious metal position added" });
    },
    onError: () => toast({ title: "Error adding position", variant: "destructive" }),
  });

  const removePreciousMutation = useMutation({
    mutationFn: (id: string) => portfolioApi.removePrecious(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["portfolio-pnl"] }); toast({ title: "Position removed" }); },
  });

  if (isLoading) return <LoadingSpinner className="h-screen" />;

  const stocks = pnl?.stocks ?? [];
  const precious = pnl?.precious ?? [];
  const periodPnl = pnl?.periodPnl ?? { today: 0, week: 0, month: 0, year: 0 };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Portfolio</h1>
        <p className="text-sm text-muted-foreground">Track your stocks, gold, and silver positions</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="col-span-2 md:col-span-1">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Value</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{pnl ? formatUSD(pnl.totalCurrentValue) : "—"}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total P&L</CardTitle></CardHeader>
          <CardContent>
            {pnl ? <><PriceChange value={pnl.totalPnl} suffix="" className="text-xl font-bold" /><PriceChange value={pnl.totalPnlPct} className="text-sm mt-1" /></> : "—"}
          </CardContent>
        </Card>
        {(["today", "week", "month", "year"] as PnlPeriod[]).slice(1).map((p) => (
          <Card key={p} className={period === p ? "border-primary" : ""}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground capitalize">{p} P&L</CardTitle></CardHeader>
            <CardContent><PriceChange value={periodPnl[p]} suffix="" className="text-xl font-bold" /></CardContent>
          </Card>
        ))}
      </div>

      {/* P&L period switcher */}
      <Tabs value={period} onValueChange={(v) => setPeriod(v as PnlPeriod)}>
        <TabsList>
          {(["today", "week", "month", "year"] as PnlPeriod[]).map((p) => (
            <TabsTrigger key={p} value={p} className="capitalize">{p}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={period} className="mt-4">
          <div className="rounded-lg border border-border p-4 text-center">
            <p className="text-sm text-muted-foreground capitalize">{period} P&L</p>
            <PriceChange value={periodPnl[period]} suffix="" className="text-3xl font-bold mt-1" />
          </div>
        </TabsContent>
      </Tabs>

      {/* Stocks section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2"><BriefcaseBusiness className="h-5 w-5" />Stocks</h2>
          <Button size="sm" onClick={() => setAddStockOpen(true)} className="gap-1"><Plus className="h-4 w-4" />Add Stock</Button>
        </div>
        {stocks.length === 0 ? (
          <EmptyState icon={BriefcaseBusiness} title="No stock positions" description="Add your first stock position." action={<Button onClick={() => setAddStockOpen(true)}>Add Stock</Button>} />
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="hidden md:grid grid-cols-[1fr_60px_80px_80px_90px_90px_90px_40px] gap-3 px-4 py-2 bg-muted/50 text-xs font-medium text-muted-foreground uppercase">
              <span>Ticker</span><span>Qty</span><span className="text-right">Buy $</span><span className="text-right">Curr $</span><span className="text-right">Value</span><span className="text-right">P&L $</span><span className="text-right">P&L %</span><span></span>
            </div>
            {stocks.map((s) => (
              <div key={s.id} className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_60px_80px_80px_90px_90px_90px_40px] gap-3 items-center px-4 py-3 border-t border-border">
                <div>
                  <span className="font-semibold">{s.ticker}</span>
                  <Badge variant="outline" className="ml-2 text-xs">{s.market}</Badge>
                </div>
                <span className="hidden md:block text-sm tabular-nums">{s.qty}</span>
                <span className="hidden md:block text-sm tabular-nums text-right">${s.buyPrice.toFixed(2)}</span>
                <span className="hidden md:block text-sm tabular-nums text-right">${s.currentPrice.toFixed(2)}</span>
                <span className="hidden md:block text-sm tabular-nums text-right font-medium">{formatUSD(s.currentValue)}</span>
                <span className="hidden md:block text-right"><PriceChange value={s.totalPnl} suffix="" className="text-sm" /></span>
                <span className="hidden md:block text-right"><PriceChange value={s.totalPnlPct} className="text-sm" /></span>
                <div className="flex justify-end">
                  <button onClick={() => removeStockMutation.mutate(s.id)} className="rounded-md p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {/* Mobile summary */}
                <div className="md:hidden col-span-1">
                  <div className="text-sm text-muted-foreground">{s.qty} shares · Buy ${s.buyPrice.toFixed(2)}</div>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-sm font-medium">{formatUSD(s.currentValue)}</span>
                    <PriceChange value={s.totalPnlPct} className="text-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Precious metals section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Coins className="h-5 w-5" />Precious Metals</h2>
          <Button size="sm" onClick={() => setAddPreciousOpen(true)} className="gap-1"><Plus className="h-4 w-4" />Add Metal</Button>
        </div>
        {precious.length === 0 ? (
          <EmptyState icon={Coins} title="No precious metal positions" description="Add gold or silver positions in grams." action={<Button onClick={() => setAddPreciousOpen(true)}>Add Metal</Button>} />
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="hidden md:grid grid-cols-[1fr_70px_80px_80px_90px_90px_40px] gap-3 px-4 py-2 bg-muted/50 text-xs font-medium text-muted-foreground uppercase">
              <span>Metal</span><span>Grams</span><span className="text-right">Buy/g</span><span className="text-right">Curr/g</span><span className="text-right">Value</span><span className="text-right">P&L %</span><span></span>
            </div>
            {precious.map((p) => (
              <div key={p.id} className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_70px_80px_80px_90px_90px_40px] gap-3 items-center px-4 py-3 border-t border-border">
                <div>
                  <span className="font-semibold">{p.metal === "GOLD" ? "Gold" : "Silver"}</span>
                </div>
                <span className="hidden md:block text-sm">{p.grams}g</span>
                <span className="hidden md:block text-sm text-right">${p.buyPrice.toFixed(2)}</span>
                <span className="hidden md:block text-sm text-right">${p.currentPricePerGram.toFixed(2)}</span>
                <span className="hidden md:block text-sm text-right font-medium">{formatUSD(p.currentValue)}</span>
                <span className="hidden md:block text-right"><PriceChange value={p.totalPnlPct} className="text-sm" /></span>
                <div className="flex justify-end">
                  <button onClick={() => removePreciousMutation.mutate(p.id)} className="rounded-md p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="md:hidden col-span-1">
                  <div className="text-sm text-muted-foreground">{p.grams}g · Buy ${p.buyPrice.toFixed(2)}/g</div>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-sm font-medium">{formatUSD(p.currentValue)}</span>
                    <PriceChange value={p.totalPnlPct} className="text-sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add stock modal */}
      <Dialog open={addStockOpen} onOpenChange={setAddStockOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Stock Position</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><Label>Market</Label>
              <Select value={sMarket} onValueChange={setSMarket}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">US Market</SelectItem>
                  <SelectItem value="SA">Saudi Market</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Ticker</Label><Input placeholder={sMarket === "SA" ? "e.g. 2222.SR" : "e.g. AAPL"} value={sTicker} onChange={(e) => setSTicke(e.target.value.toUpperCase())} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Quantity</Label><Input type="number" placeholder="100" value={sQty} onChange={(e) => setSQty(e.target.value)} /></div>
              <div className="space-y-1"><Label>Buy Price</Label><Input type="number" placeholder="150.00" value={sBuyPrice} onChange={(e) => setSBuyPrice(e.target.value)} /></div>
            </div>
            <div className="space-y-1"><Label>Buy Date (optional)</Label><Input type="date" value={sBuyDate} onChange={(e) => setSBuyDate(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddStockOpen(false)}>Cancel</Button>
              <Button onClick={() => addStockMutation.mutate()} disabled={!sTicker || !sQty || !sBuyPrice || addStockMutation.isPending}>
                {addStockMutation.isPending ? "Adding…" : "Add Position"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add precious modal */}
      <Dialog open={addPreciousOpen} onOpenChange={setAddPreciousOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Precious Metal</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1"><Label>Metal</Label>
              <Select value={pMetal} onValueChange={setPMetal}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GOLD">Gold</SelectItem>
                  <SelectItem value="SILVER">Silver</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Grams</Label><Input type="number" placeholder="100" value={pGrams} onChange={(e) => setPGrams(e.target.value)} /></div>
              <div className="space-y-1"><Label>Buy Price / gram (USD)</Label><Input type="number" placeholder="60.00" value={pBuyPrice} onChange={(e) => setPBuyPrice(e.target.value)} /></div>
            </div>
            <div className="space-y-1"><Label>Buy Date (optional)</Label><Input type="date" value={pBuyDate} onChange={(e) => setPBuyDate(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddPreciousOpen(false)}>Cancel</Button>
              <Button onClick={() => addPreciousMutation.mutate()} disabled={!pGrams || !pBuyPrice || addPreciousMutation.isPending}>
                {addPreciousMutation.isPending ? "Adding…" : "Add Position"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
