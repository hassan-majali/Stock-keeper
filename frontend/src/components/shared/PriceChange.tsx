import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface PriceChangeProps {
  value: number | null;
  showIcon?: boolean;
  className?: string;
  suffix?: string;
}

export function PriceChange({ value, showIcon = true, className, suffix = "%" }: PriceChangeProps) {
  if (value == null) return <span className="text-muted-foreground">—</span>;

  const isPositive = value > 0;
  const isNegative = value < 0;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium tabular-nums",
        isPositive && "text-emerald-500",
        isNegative && "text-red-500",
        !isPositive && !isNegative && "text-muted-foreground",
        className
      )}
    >
      {showIcon && (
        isPositive ? <TrendingUp className="h-3.5 w-3.5" /> :
        isNegative ? <TrendingDown className="h-3.5 w-3.5" /> :
        <Minus className="h-3.5 w-3.5" />
      )}
      {isPositive ? "+" : ""}{value.toFixed(2)}{suffix}
    </span>
  );
}
