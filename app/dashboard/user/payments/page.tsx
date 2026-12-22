"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { PaymentsTable } from "@/components/dashboard/PaymentsTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyPayments, type MyPaymentsResult } from "@/lib/api/payments";
import { getToken } from "@/lib/auth-client";

// The payment record statuses the API stores, plus "" for "all".
const STATUS_OPTIONS = ["", "VALID", "FAILED", "CANCELLED"];

// Payment History: the buyer's own records from GET /api/payments/my.
export default function PaymentHistoryPage() {
  const [result, setResult] = useState<MyPaymentsResult | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      Promise.resolve().then(() => {
        if (!isCancelled) {
          setError("Please log in again to see your payment history.");
          setIsLoading(false);
        }
      });
      return;
    }

    // The status filter and paging run on the server (?status=&page=).
    getMyPayments(token, status || undefined, page)
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load your payments");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true; // ignore late responses from an older filter
    };
  }, [status, page]);

  const payments = result?.payments ?? [];

  // Search runs over the loaded list (the API has no search for payments).
  const visiblePayments = useMemo(() => {
    const loaded = result?.payments ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return loaded;

    return loaded.filter((payment) =>
      [payment.tranId, payment.cropName].some((value) =>
        (value ?? "").toLowerCase().includes(term)
      )
    );
  }, [result, search]);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: search + status filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by transaction id or crop..."
            className="pl-9"
            aria-label="Search payments"
          />
        </div>

        <Select
          value={status}
          onChange={(event) => {
            setIsLoading(true);
            setError(null);
            setPage(1);
            setStatus(event.target.value);
          }}
          className="sm:w-44"
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option || "All statuses"}
            </option>
          ))}
        </Select>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load your payments"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {/* Empty: no records at all, or no match for the filters */}
      {!isLoading && !error && visiblePayments.length === 0 && (
        payments.length === 0 ? (
          <EmptyState
            title="No payments yet"
            description="Every Stripe attempt for your pre-orders will be listed here."
            action={
              <Link href="/batches">
                <Button>Browse Harvests</Button>
              </Link>
            }
          />
        ) : (
          <EmptyState title="No matching payments" description="Try another search term or status." />
        )
      )}

      {/* Results */}
      {!isLoading && !error && visiblePayments.length > 0 && (
        <div className="rounded-xl border border-border bg-card">
          <PaymentsTable payments={visiblePayments} />
        </div>
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
