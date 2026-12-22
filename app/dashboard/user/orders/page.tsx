"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { OrdersTable } from "@/components/dashboard/OrdersTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyOrders, type MyOrdersResult, type Order } from "@/lib/api/orders";
import { createCheckout } from "@/lib/api/payments";
import { getToken } from "@/lib/auth-client";

// The same status values the API stores, plus "" for "all".
const STATUS_OPTIONS = ["", "pending", "confirmed", "dispatched", "delivered", "cancelled", "failed"];

// My Orders: the buyer's own pre-orders from GET /api/orders/my.
export default function MyOrdersPage() {
  const [result, setResult] = useState<MyOrdersResult | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // The order whose checkout is being (re)opened right now.
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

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

      // The status filter and paging run on the server (?status=&page=).
      getMyOrders(token, status || undefined, page)
        .then((data) => {
          if (!isCancelled) setResult(data);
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
  }, [status, page, reloadKey]);

  const orders = result?.orders ?? [];

  // Retry the payment of a pending/unpaid order.
  // The API re-checks ownership and the order state, and it reuses the open
  // Checkout session when there is one (no duplicate sessions).
  const handleRetryPayment = async (order: Order) => {
    // Same eligibility rule the API enforces.
    if (order.status !== "pending" || order.paymentStatus !== "unpaid") {
      toast.error("This order is not waiting for payment.");
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setPayingOrderId(order._id);
    try {
      const checkout = await createCheckout(token, order._id);

      if (!checkout.checkoutUrl) {
        toast.error("The payment page is not available. Try again later.");
        return;
      }

      toast.success("Opening the payment page");
      window.location.href = checkout.checkoutUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start the payment");
      // The order may have changed meanwhile (paid or expired) - reload it.
      setReloadKey((key) => key + 1);
    } finally {
      setPayingOrderId(null);
    }
  };

  // Search runs over the already loaded list,
  // because the orders API has no search parameter.
  const visibleOrders = useMemo(() => {
    const loaded = result?.orders ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return loaded;

    return loaded.filter((order) =>
      [order._id, order.batchTitle, order.cropName].some((value) =>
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
            placeholder="Search by order id or crop..."
            className="pl-9"
            aria-label="Search orders"
          />
        </div>

        <Select
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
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
          <OrdersTable
            orders={visibleOrders}
            onRetryPayment={handleRetryPayment}
            payingOrderId={payingOrderId}
          />
        </div>
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
