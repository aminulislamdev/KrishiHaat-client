"use client";

import { useEffect, useState } from "react";
import { AdminTransactionsTable } from "@/components/dashboard/AdminTransactionsTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminPayments, type AdminPaymentsResult } from "@/lib/api/admin";
import { getToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

// The payment record statuses the API stores, plus "All".
const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

// Platform transactions: every payment record and the settled revenue.
export default function AdminTransactionsPage() {
  const [result, setResult] = useState<AdminPaymentsResult | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      setError("Please log in again to view transactions.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // The status filter and paging run on the server (?status=&page=).
    // totalValidRevenue is always the whole platform total, never the filtered sum.
    getAdminPayments(token, status || undefined, page)
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load transactions");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [status, page]);

  const payments = result?.payments ?? [];
  const totalRevenue = result?.totalValidRevenue ?? 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Settled revenue - one strong number, always the platform total. */}
      <div className="flex flex-col gap-1 rounded-xl bg-secondary/60 p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Total valid revenue</p>
          <p className="mt-1 font-heading text-3xl sm:text-4xl">
            BDT {totalRevenue.toLocaleString()}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">Excludes failed and cancelled transactions</p>
      </div>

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
          title="Could not load transactions"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && payments.length === 0 && (
        <EmptyState
          title={status ? "No transactions with this status" : "No transactions yet"}
          description={
            status
              ? "Try another status tab."
              : "Payments appear here after buyers check out with Stripe."
          }
          action={
            status ? (
              <Button variant="outline" onClick={() => setStatus("")}>
                Show all transactions
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && payments.length > 0 && (
        <AdminTransactionsTable payments={payments} />
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
