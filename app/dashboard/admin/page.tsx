"use client";

import { useEffect, useState } from "react";
import { CreditCard, Package, Sprout, Users } from "lucide-react";
import { AdminOrdersChart } from "@/components/dashboard/AdminOrdersChart";
import { PlatformActivity } from "@/components/dashboard/PlatformActivity";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminBatches,
  getAdminPayments,
  getAdminStats,
  type AdminStats,
} from "@/lib/api/admin";
import type { Batch } from "@/lib/api/batches";
import type { PaymentRecord } from "@/lib/api/payments";
import { getToken } from "@/lib/auth-client";

// Admin overview: platform numbers, one aggregation chart
// and the latest real activity.
export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.resolve()
      .then(() => {
        const token = getToken();
        if (!token) {
          setError("Please log in again to see the admin overview.");
          return;
        }

        // Three independent admin endpoints -> run them in parallel.
        // The activity panel only needs the newest page of each list.
        return Promise.all([
          getAdminStats(token),
          getAdminBatches(token, undefined, 1, 20),
          getAdminPayments(token, undefined, 1, 20),
        ]).then(([statsData, batchesData, paymentsData]) => {
          setStats(statsData);
          setBatches(batchesData.batches);
          setPayments(paymentsData.payments);
        });
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load the admin overview")
      )
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Loading */}
      {isLoading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </>
      )}

      {/* Error */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load the admin overview"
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
          {/* Numbers from GET /api/admin/stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total valid revenue"
              value={"BDT " + stats.totalRevenue.toLocaleString()}
              icon={CreditCard}
              hint="From VALID Stripe payments"
            />
            <StatCard
              label="Harvest batches"
              value={stats.totalBatches}
              icon={Package}
              hint="Listed by all operators"
            />
            <StatCard
              label="Operators"
              value={stats.totalOperators}
              icon={Sprout}
              hint={stats.pendingOperators + " waiting for verification"}
            />
            <StatCard
              label="Registered users"
              value={stats.totalUsers}
              icon={Users}
              hint="Buyers, operators and admins"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <AdminOrdersChart data={stats.chart.ordersPerMonth} />
            <PlatformActivity batches={batches} payments={payments} />
          </div>
        </>
      )}
    </div>
  );
}
