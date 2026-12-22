"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Scale, Users, Wallet } from "lucide-react";
import { displayBatchStatus } from "@/lib/batch-eligibility";
import { BatchBuyerList } from "@/components/dashboard/BatchBuyerList";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatchOrders, type BatchOrdersResult } from "@/lib/api/batches";
import { getToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

// Format a date safely (a bad value must not crash the page).
const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

// Batch details for its owner: summary numbers + the buyer list.
export default function BatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = String(params.id);

  const [result, setResult] = useState<BatchOrdersResult | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      void Promise.resolve().then(() => {
        if (!isCancelled) {
          setError("Please log in again to see this batch.");
          setIsLoading(false);
        }
      });
      return () => {
        isCancelled = true;
      };
    }

    // The API returns this batch only when it belongs to the logged-in operator.
    getBatchOrders(token, batchId, page)
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load this batch");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [batchId, page]);

  const batch = result?.batch;
  const summary = result?.summary;

  const totalKg = batch?.totalKg ?? 0;
  const reservedKg = summary?.reservedKg ?? summary?.totalKgSold ?? 0;
  const confirmedKg = summary?.confirmedKg ?? 0;
  const availableKg = summary?.availableKg ?? batch?.availableKg ?? 0;
  const filledPercent = totalKg > 0 ? Math.round((reservedKg / totalKg) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Back link + heading */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/operator/my-batches"
          aria-label="Back to my batches"
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
        >
          <ArrowLeft className="size-5" />
        </Link>
        <h2 className="font-heading text-xl sm:text-2xl">Batch Buyer List</h2>
      </div>

      {/* Loading */}
      {isLoading && (
        <>
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </>
      )}

      {/* Error (unknown id, another operator's batch or API down) */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load this batch"
          description={error}
          action={
            <Link href="/dashboard/operator/my-batches">
              <Button variant="outline">Back to My Batches</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && result && (
        <>
          {/* Summary: inventory numbers come from the API summary */}
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            {batch?.image && (
              <div className="relative aspect-16/7 w-full bg-muted">
                <Image
                  src={batch.image}
                  alt={batch.title ?? "Harvest batch"}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {batch?.cropName ?? "Harvest batch"}
                  </p>
                  <p className="truncate font-heading text-xl">{batch?.title ?? "-"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Scheduled harvest: {formatDate(batch?.harvestDate)} · Price per kg: BDT{" "}
                    {(batch?.pricePerKg ?? 0).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={displayBatchStatus(batch ?? { _id: "" })} />
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Scale className="size-3.5" /> Reserved quantity
                  </p>
                  <p className="mt-1 font-heading text-xl">
                    {reservedKg} / {totalKg} kg
                  </p>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${filledPercent}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{filledPercent}% reserved</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Confirmed quantity</p>
                  <p className="mt-1 font-heading text-xl">{confirmedKg} kg</p>
                  <p className="mt-1 text-xs text-muted-foreground">from paid orders</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Available quantity</p>
                  <p className="mt-1 font-heading text-xl">{availableKg} kg</p>
                  <p className="mt-1 text-xs text-muted-foreground">still orderable</p>
                </div>

                <div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Wallet className="size-3.5" /> Confirmed sales
                  </p>
                  <p className="mt-1 font-heading text-xl">
                    BDT {(summary?.revenue ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" /> {summary?.totalOrders ?? 0} orders
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Buyer list */}
          <section className="rounded-xl border border-border bg-card">
            <div className="p-5">
              <h3 className="font-heading text-lg">Buyers</h3>
            </div>

            {result.orders.length === 0 ? (
              <div className="p-5 pt-0">
                <EmptyState
                  title="No orders yet"
                  description="Buyers appear here after they pre-order this batch."
                />
              </div>
            ) : (
              <BatchBuyerList orders={result.orders} />
            )}
          </section>

          <PaginationControls
            page={result.page}
            totalPages={result.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
