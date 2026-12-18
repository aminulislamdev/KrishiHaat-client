import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BatchOverview } from "@/components/batches/BatchOverview";
import { PreOrderForm } from "@/components/batches/PreOrderForm";
import { EmptyState } from "@/components/shared/EmptyState";
import { getBatchById, type Batch } from "@/lib/api/batches";
import { ApiError } from "@/lib/apiFetch";

export const metadata: Metadata = {
  title: "Batch details - KrishiHaat",
};

// The batch is loaded on the server, so a missing batch can use
// the real Not Found page and the first paint already has the data.
export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
