import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// One source of truth for status colors across the whole site,
// so "open" looks the same on every page and dashboard.
const STATUS_STYLES: Record<string, string> = {
  // Batch
  open: "border-success/30 bg-success/15 text-success",
  expired: "border-warning/30 bg-warning/15 text-warning",
  dispatched: "border-primary/30 bg-primary/15 text-primary",
  delivered: "border-success/30 bg-success/15 text-success",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
  // Order
  pending: "border-warning/30 bg-warning/15 text-warning",
  confirmed: "border-primary/30 bg-primary/15 text-primary",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  // Payment (order)
  unpaid: "border-border bg-muted text-muted-foreground",
  paid: "border-success/30 bg-success/15 text-success",
  refund_pending: "border-warning/30 bg-warning/15 text-warning",
  // Payment record
  VALID: "border-success/30 bg-success/15 text-success",
  FAILED: "border-destructive/30 bg-destructive/10 text-destructive",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Unknown statuses still render, with a neutral style.
  const style = STATUS_STYLES[status] ?? "border-border bg-muted text-muted-foreground";

  return (
    <Badge variant="outline" className={cn("capitalize", style, className)}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
