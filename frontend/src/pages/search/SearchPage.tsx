import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Plus, TrendingUp, Sparkles } from "lucide-react";
import { aiApi } from "@/api/ai.api";
import { watchlistApi } from "@/api/watchlist.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { SearchResult } from "@/types";

const EXAMPLE_QUERIES = [
  "AI companies in semiconductor industry",
  "Saudi banks with high dividend yield",
  "Renewable energy companies in US",
  "Saudi Arabia Vision 2030 beneficiaries",
  "Cloud computing infrastructure companies",
];

export function SearchPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const searchMutation = useMutation({
    mutationFn: (q: string) => aiApi.search(q),
    onSuccess: (data) => { setResults(data); setHasSearched(true); },
    onError: () => toast({ title: "Search failed. Ensure ANTHROPIC_API_KEY is configured.", variant: "destructive" }),
  });

  const addMutation = useMutation({
    mutationFn: ({ ticker, market }: { ticker: string; market: string }) =>
      watchlistApi.add(ticker, market),
    onSuccess: (_, { ticker }) => {
      qc.invalidateQueries({ queryKey: ["watchlist"] });
      toast({ title: `${ticker} added to watchlist` });
    },
    onError: (e: { response?: { data?: { error?: string } } }) => {
      toast({ title: e.response?.data?.error ?? "Could not add to watchlist", variant: "destructive" });
    },
  });

  function handleSearch() {
    if (!query.trim()) return;
    searchMutation.mutate(query.trim());
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" /> AI Stock Search
        </h1>
        <p className="text-sm text-muted-foreground">Describe what you're looking for in natural language</p>
      </div>

      {/* Search input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="e.g. AI companies in energy and semiconductors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={!query.trim() || searchMutation.isPending} className="gap-2">
          {searchMutation.isPending ? (
            <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> Searching…</>
          ) : (
            <><Search className="h-4 w-4" /> Search</>
          )}
        </Button>
      </div>

      {/* Example queries */}
      {!hasSearched && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Try these examples</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUERIES.map((q) => (
              <button
                key={q}
                onClick={() => { setQuery(q); searchMutation.mutate(q); }}
                className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {searchMutation.isPending && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Claude is finding companies that match your description…</p>
        </div>
      )}

      {hasSearched && !searchMutation.isPending && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {results.length > 0 ? `${results.length} companies found for "${query}"` : `No companies found for "${query}"`}
          </p>
          {results.map((r) => (
            <div key={r.ticker} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 rounded-md bg-primary/10 p-2 shrink-0">
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{r.ticker}</span>
                    <Badge variant="outline">{r.market === "SA" ? "Saudi Market" : "US Market"}</Badge>
                  </div>
                  <p className="text-sm font-medium">{r.name}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{r.description}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 gap-1"
                onClick={() => addMutation.mutate({ ticker: r.ticker, market: r.market })}
                disabled={addMutation.isPending}
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Watchlist</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
