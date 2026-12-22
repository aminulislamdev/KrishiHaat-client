"use client";

import { useEffect, useState } from "react";
import { AdminBatchesTable } from "@/components/dashboard/AdminBatchesTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminBatches, type AdminBatchesResult } from "@/lib/api/admin";
import { getToken } from "@/lib/auth-client";
import { BATCH_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";

// "All" plus every status the API stores.
const STATUS_TABS = [
  { value: "", label: "All batches" },
  ...BATCH_STATUSES.map((status) => ({
    value: status,
    label: status.charAt(0).toUpperCase() + status.slice(1),
  })),
];

// Platform batch monitor: read-only oversight of every batch.
export default function AdminBatchesPage() {
  const [result, setResult] = useState<AdminBatchesResult | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      setError("Please log in again to view batches.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // The status filter and paging run on the server (?status=&page=).
    getAdminBatches(token, status || undefined, page)
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load batches");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [status, page]);

  const batches = result?.batches ?? [];

  return (
    <div className="flex flex-col gap-4">
      {/* Status tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setPage(1);
              setStatus(tab.value);
            }}
            aria-pressed={status === tab.value}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm transition-colors",
              status === tab.value
                ? "bg-primary/15 font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          title="Could not load batches"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && batches.length === 0 && (
        <EmptyState
          title={status ? "No batches with this status" : "No batches yet"}
          description={
            status
              ? "Try another status tab."
              : "Batches appear here as soon as operators list their harvests."
          }
          action={
            status ? (
              <Button variant="outline" onClick={() => setStatus("")}>
                Show all batches
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && batches.length > 0 && <AdminBatchesTable batches={batches} />}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
