import { Skeleton } from "@/components/ui/skeleton";

// Instant fallback while a dashboard route loads.
// It also lets Next.js validate instant navigation for the segment.
export default function DashboardLoading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="hidden h-96 w-64 lg:block" />
      <div className="flex-1 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}
