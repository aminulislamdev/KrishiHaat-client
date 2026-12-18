import { Skeleton } from "@/components/ui/skeleton";

// Placeholder with the same shape as BatchCard,
// so the grid does not jump when the real data arrives.
export function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3">
      <Skeleton className="aspect-4/3 w-full rounded-lg" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}
