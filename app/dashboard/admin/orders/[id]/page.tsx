"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminOrderDetails } from "@/components/dashboard/AdminOrderDetails";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminOrderById } from "@/lib/api/admin";
import type { Order } from "@/lib/api/orders";
import { getToken } from "@/lib/auth-client";

// One order, opened from the admin orders list.
// Read-only: there is intentionally no action button on this page.
export default function AdminOrderDetailsPage() {
  const params = useParams();
  const orderId = String(params.id ?? "");

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      queueMicrotask(() => {
        if (isCancelled) return;
        setError("Please log in again to view this order.");
        setIsLoading(false);
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    getAdminOrderById(token, orderId)
      .then((data) => {
        if (!isCancelled) setOrder(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load this order");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [orderId, reloadKey]);

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/dashboard/admin/orders"
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to orders
      </Link>

      {isLoading && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-4 h-32 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          title="Could not load this order"
          description={error}
          action={
            <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && order && <AdminOrderDetails order={order} />}
    </div>
  );
}
