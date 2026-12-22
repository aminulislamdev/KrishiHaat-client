import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BatchOverview } from "@/components/batches/BatchOverview";
import { PreOrderForm } from "@/components/batches/PreOrderForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatchById, type Batch } from "@/lib/api/batches";
import { ApiError } from "@/lib/apiFetch";

export const metadata: Metadata = {
  title: "Batch details - KrishiHaat",
};

// A placeholder shaped like the details page while the batch loads.
function BatchDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <Skeleton className="aspect-16/10 w-full rounded-2xl" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}

// The batch is loaded on the server, so a missing batch can use
// the real Not Found page. params and the API call are runtime data,
// so they live behind Suspense (required by Cache Components).
// The HTTP status of an unknown id is decided by the proxy (proxy.ts),
// because a streamed notFound() can only change the UI, not the status.
export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<BatchDetailsSkeleton />}>
      <BatchDetails params={params} />
    </Suspense>
  );
}

async function BatchDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let batch: Batch | null = null;
  let loadError: string | null = null;

  try {
    batch = await getBatchById(id);
  } catch (error) {
    // A 404 is not an error here - it is handled below with notFound().
    if (!(error instanceof ApiError && error.status === 404)) {
      loadError = error instanceof Error ? error.message : "Could not load this batch";
    }
  }

  // Null batch without an error means the API answered 404.
  if (!batch && !loadError) notFound();

  if (!batch) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Could not load this batch"
          description={loadError ?? undefined}
          action={
            <Link href="/batches" className="text-sm font-medium text-primary hover:underline">
              Back to batches
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <BatchOverview batch={batch} />

        {/* Sticky on large screens so the form stays visible while reading */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <PreOrderForm batch={batch} />
        </div>
      </div>
    </div>
  );
}
