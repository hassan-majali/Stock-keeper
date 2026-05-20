import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Brain, TrendingUp, TrendingDown, Minus, RefreshCw } from "lucide-react";
import { aiApi } from "@/api/ai.api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { AiAnalysis } from "@/types";

function RecommendationBadge({ rec }: { rec: AiAnalysis["recommendation"] }) {
  if (rec === "BUY") return <Badge className="bg-emerald-500 text-white text-sm px-3 py-1">BUY</Badge>;
  if (rec === "SELL") return <Badge className="bg-red-500 text-white text-sm px-3 py-1">SELL</Badge>;
  return <Badge variant="secondary" className="text-sm px-3 py-1">HOLD</Badge>;
}

function ConfidenceBadge({ confidence }: { confidence: AiAnalysis["confidence"] }) {
  const variant = confidence === "High" ? "success" : confidence === "Medium" ? "warning" : "outline";
  return <Badge variant={variant as "success" | "warning" | "outline"}>{confidence} Confidence</Badge>;
}

export function AiAnalysisTab({ ticker }: { ticker: string }) {
  const [enabled, setEnabled] = useState(false);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["ai-analysis", ticker],
    queryFn: () => aiApi.analyze(ticker),
    enabled,
    staleTime: 30 * 60_000,
  });

  if (!enabled) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-primary/10 p-4">
          <Brain className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">AI Stock Analysis</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Get a frank AI-powered buy/sell recommendation for <strong>{ticker}</strong> with short-term and long-term outlooks.
        </p>
        <Button className="mt-4" onClick={() => setEnabled(true)}>
          Generate Analysis
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">Uses Claude AI · Results cached 30 min</p>
      </div>
    );
  }

  if (isLoading || isFetching) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <LoadingSpinner />
        <p className="text-sm text-muted-foreground">Claude is analyzing {ticker}…</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Recommendation header */}
      <div className="rounded-lg border border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {data.recommendation === "BUY" ? (
            <TrendingUp className="h-6 w-6 text-emerald-500" />
          ) : data.recommendation === "SELL" ? (
            <TrendingDown className="h-6 w-6 text-red-500" />
          ) : (
            <Minus className="h-6 w-6 text-muted-foreground" />
          )}
          <div>
            <RecommendationBadge rec={data.recommendation} />
            <p className="mt-1 text-sm text-muted-foreground">{data.reasoning}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <ConfidenceBadge confidence={data.confidence} />
          <button onClick={() => refetch()} className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1">
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>
      </div>

      {/* Short-term */}
      <div className="rounded-lg border border-border p-4 space-y-2">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">Short Term</span>
          1–3 Month Outlook
        </h3>
        <p className="text-sm leading-relaxed text-foreground/90">{data.shortTerm}</p>
      </div>

      {/* Long-term */}
      <div className="rounded-lg border border-border p-4 space-y-2">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">Long Term</span>
          1–2 Year Outlook
        </h3>
        <p className="text-sm leading-relaxed text-foreground/90">{data.longTerm}</p>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground border-t border-border pt-3">{data.disclaimer}</p>
    </div>
  );
}
