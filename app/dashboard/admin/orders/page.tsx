"use client";

import { useEffect, useState } from "react";
import { AdminOrdersTable } from "@/components/dashboard/AdminOrdersTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminOrders, type AdminOrdersResult } from "@/lib/api/admin";
import { getToken } from "@/lib/auth-client";
import { ORDER_STATUSES } from "@/lib/constants";

// Admin order oversight: every order, read-only.
// Search, status and dates run on the server, so the page only
// sends the current values and renders what comes back.
export default function AdminOrdersPage() {
  const [result, setResult] = useState<AdminOrdersResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Applied filters: what the API actually receives.
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  // The search box keeps its own text until the form is submitted.
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      // Deferred so state is not set during the effect itself.
      queueMicrotask(() => {
        if (isCancelled) return;
        setError("Please log in again to view orders.");
        setIsLoading(false);
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    getAdminOrders(token, {
      search: search || undefined,
      status: status || undefined,
      from: from || undefined,
      to: to || undefined,
      page,
    })
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load orders");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [search, status, from, to, page, reloadKey]);

  // Any filter change starts again from page 1.
  const applySearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  };

  const clearFilters = () => {
    setSearchText("");
    setSearch("");
    setStatus("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const hasFilters = Boolean(search || status || from || to);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:p-4">
        <form onSubmit={applySearch} className="flex gap-2">
          <Input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by order id or buyer name"
            aria-label="Search orders"
          />
          <Button type="submit" className="shrink-0">
            Search
          </Button>
        </form>

        <div className="grid gap-2 sm:grid-cols-3">
          <Select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            aria-label="Filter by order status"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </option>
            ))}
          </Select>

          <Input
            type="date"
            value={from}
            onChange={(event) => {
              setPage(1);
              setFrom(event.target.value);
            }}
            aria-label="Orders created from"
          />

          <Input
            type="date"
            value={to}
            onChange={(event) => {
              setPage(1);
              setTo(event.target.value);
            }}
            aria-label="Orders created until"
          />
        </div>

        {hasFilters && (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {/* Error + retry */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load orders"
          description={error}
          action={
            <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {/* Empty */}
      {!isLoading && !error && result?.orders.length === 0 && (
        <EmptyState
          title={hasFilters ? "No orders match these filters" : "No orders yet"}
          description={
            hasFilters
              ? "Try another order id, buyer name, status or date range."
              : "Orders appear here as soon as buyers pre-order a harvest."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      )}

      {/* Populated */}
      {!isLoading && !error && result && result.orders.length > 0 && (
        <>
          <AdminOrdersTable orders={result.orders} />

          <div className="flex flex-col items-center gap-2">
            <p className="text-xs text-muted-foreground">
              Page {result.page} of {result.totalPages} ({result.total} orders)
            </p>
            <PaginationControls
              page={result.page}
              totalPages={result.totalPages}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}
