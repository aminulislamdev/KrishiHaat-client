"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Package, Scale, ShoppingBag, Sprout } from "lucide-react";
import { OrderStatusSummary } from "@/components/dashboard/OrderStatusSummary";
import { RecentOrdersTable } from "@/components/dashboard/RecentOrdersTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyOrders, type Order } from "@/lib/api/orders";
import { getMyStats, type BuyerStats } from "@/lib/api/users";
import { getToken } from "@/lib/auth-client";

// Buyer overview: four counters, the latest pre-orders
// and a status summary - all from the real API.
export default function UserDashboardPage() {
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // The token lives in localStorage, so it is read after mount.
    const token = getToken();
    if (!token) {
      setError("Please log in again to see your dashboard.");
      setIsLoading(false);
      return;
    }

    // Two independent API calls -> run them in parallel.
    // The overview only needs a bounded preview (the summary counts it).
    Promise.all([getMyStats(token), getMyOrders(token, undefined, 1, 50)])
      .then(([statsData, ordersData]) => {
        setStats(statsData);
        setOrders(ordersData.orders);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load your dashboard")
      )
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Loading: the same shapes as the final cards and panels. */}
      {isLoading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </>
      )}

      {/* Error: explain and offer a retry. */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load your dashboard"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total orders"
              value={stats.totalOrders}
              icon={ShoppingBag}
              hint="All pre-orders you placed"
            />
            <StatCard
              label="Active orders"
              value={stats.activeOrders}
              icon={Package}
              hint="Confirmed or dispatched"
            />
            <StatCard
              label="Total kg purchased"
              value={stats.totalKg}
              icon={Scale}
              hint="Kg from paid orders"
            />
            <StatCard
              label="Total spent"
              value={"BDT " + stats.totalSpent.toLocaleString()}
              icon={CreditCard}
              hint="Paid so far"
            />
          </div>

          {orders.length === 0 ? (
            // Empty: invite the buyer to act instead of showing an empty table.
            <EmptyState
              title="No pre-orders yet"
              description="When you reserve a harvest, it will appear here and in My Orders."
              action={
                <Link href="/batches">
                  <Button className="gap-2">
                    <Sprout className="size-4" /> Browse Harvests
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <RecentOrdersTable orders={orders.slice(0, 5)} />
              <OrderStatusSummary orders={orders} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
