"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { OrdersTable } from "@/components/dashboard/OrdersTable";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyOrders, type Order } from "@/lib/api/orders";
import { getToken } from "@/lib/auth-client";

// The same status values the API stores, plus "" for "all".
const STATUS_OPTIONS = ["", "pending", "confirmed", "dispatched", "delivered", "cancelled", "failed"];

// My Orders: the buyer's own pre-orders from GET /api/orders/my.
export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    Promise.resolve().then(() => {
      if (isCancelled) return;

      setIsLoading(true);
      setError(null);

      if (!token) {
        setError("Please log in again to see your orders.");
        setIsLoading(false);
        return;
      }

      // The status filter runs on the server (?status=...).
      getMyOrders(token, status || undefined)
        .then((data) => {
          if (!isCancelled) setOrders(data);
        })
        .catch((err: unknown) => {
          if (!isCancelled) {
            setError(err instanceof Error ? err.message : "Could not load your orders");
          }
        })
        .finally(() => {
          if (!isCancelled) setIsLoading(false);
        });
    });

    return () => {
      isCancelled = true; // ignore late responses from an older filter
    };
  }, [status]);

  // Search runs over the already loaded list,
  // because the orders API has no search parameter.
  const visibleOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return orders;

    return orders.filter((order) =>
      [order._id, order.batchTitle, order.cropName].some((value) =>
        (value ?? "").toLowerCase().includes(term)
      )
    );
  }, [orders, search]);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: search + status filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by order id or crop..."
            className="pl-9"
            aria-label="Search orders"
          />
        </div>

        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="sm:w-44"
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option ? option.charAt(0).toUpperCase() + option.slice(1) : "All statuses"}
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
          title="Could not load your orders"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {/* Empty: either no orders at all, or no match for the filters */}
      {!isLoading && !error && visibleOrders.length === 0 && (
        orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="Your pre-orders will appear here after you reserve a harvest."
            action={
              <Link href="/batches">
                <Button>Browse Harvests</Button>
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="No matching orders"
            description="Try another search term or status."
          />
        )
      )}

      {/* Results */}
      {!isLoading && !error && visibleOrders.length > 0 && (
        <div className="rounded-xl border border-border bg-card">
          <OrdersTable orders={visibleOrders} />
        </div>
      )}
    </div>
  );
}
