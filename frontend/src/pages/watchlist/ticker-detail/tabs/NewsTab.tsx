import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Newspaper } from "lucide-react";
import { newsApi } from "@/api/news.api";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDistanceToNow } from "date-fns";

function formatNewsDate(raw: string): string {
  try {
    const formatted = raw.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/, "$1-$2-$3T$4:$5:$6");
    return formatDistanceToNow(new Date(formatted), { addSuffix: true });
  } catch {
    return raw;
  }
}

export function NewsTab({ ticker }: { ticker: string }) {
  const { data: articles = [], isLoading, error } = useQuery({
    queryKey: ["news", ticker],
    queryFn: () => newsApi.byTicker(ticker),
    staleTime: 15 * 60_000,
  });

  if (isLoading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
        Unable to load news. Ensure ALPHA_VANTAGE_API_KEY is configured.
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <EmptyState
        icon={Newspaper}
        title="No news found"
        description={`No recent news articles found for ${ticker}.`}
      />
    );
  }

  return (
    <div className="space-y-3">
      {articles.map((article, i) => (
        <a
          key={i}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-medium leading-snug group-hover:text-primary transition-colors line-clamp-2">
                {article.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{article.summary}</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">{article.source}</span>
                <span>·</span>
                <span>{formatNewsDate(article.publishedAt)}</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              {article.sentiment && (
                <Badge
                  variant={article.sentiment === "Bullish" ? "bullish" : article.sentiment === "Bearish" ? "bearish" : "neutral"}
                >
                  {article.sentiment}
                </Badge>
              )}
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
