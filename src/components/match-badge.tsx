import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function MatchBadge({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  const label =
    score >= 70 ? "Strong match" : score >= 40 ? "Good match" : "Possible fit";

  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-0 font-medium",
        score >= 70 && "bg-teal-800 text-teal-50",
        score >= 40 && score < 70 && "bg-teal-100 text-teal-900",
        score < 40 && "bg-amber-100 text-amber-950",
        className,
      )}
    >
      {score}% · {label}
    </Badge>
  );
}
