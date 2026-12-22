"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays, Package, Sprout, TrendingUp, Wallet } from "lucide-react";
import { BatchActivityTable } from "@/components/dashboard/BatchActivityTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { VerificationBanner } from "@/components/dashboard/VerificationBanner";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import type { Batch } from "@/lib/api/batches";
import {
  getOperatorBatches,
  getOperatorStats,
  type OperatorStats,
} from "@/lib/api/operator";
import { getMe, type UserProfile } from "@/lib/api/users";
import { getToken } from "@/lib/auth-client";

// Operator overview: verification status, dashboard numbers,
// the next harvest and the latest batches - all from the real API.
export default function OperatorDashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Defer token lookup so state updates happen after the effect body.
    Promise.resolve()
      .then(() => {
        const token = getToken();
        if (!token) {
          throw new Error("Please log in again to see your dashboard.");
        }

        // Three independent API calls -> run them in parallel.
        // A bounded preview is enough for the next harvest + recent table.
        return Promise.all([
          getMe(token),
          getOperatorStats(token),
          getOperatorBatches(token, { page: 1, limit: 50 }),
        ]);
      })
      .then(([profileData, statsData, batchesData]) => {
        if (cancelled) return;
        setProfile(profileData);
        setStats(statsData);
        setBatches(batchesData.batches);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load your dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // The next harvest among open batches (soonest date first).
  const nextHarvest = batches
    .filter((batch) => batch.status === "open" && batch.harvestDate)
    .sort(
      (a, b) => new Date(a.harvestDate ?? 0).getTime() - new Date(b.harvestDate ?? 0).getTime()
    )[0];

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
          <Skeleton className="h-72 rounded-xl" />
        </>
      )}

      {/* Error */}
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

      {!isLoading && !error && (
        <>
          {/* Unverified operators see this until an admin verifies them. */}
          {profile && !profile.isVerified && <VerificationBanner />}

          {/* Next harvest strip - only when an open batch has a date. */}
          {nextHarvest && (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <CalendarDays className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">
                    Next harvest:{" "}
                    {nextHarvest.harvestDate
                      ? format(new Date(nextHarvest.harvestDate), "d MMM yyyy")
                      : "to be announced"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {nextHarvest.title} ({nextHarvest.availableKg ?? 0} kg still available)
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/operator/my-batches"
                className="text-sm text-primary hover:underline"
              >
                Manage batches
              </Link>
            </div>
          )}

          {/* Numbers from GET /api/operator/stats */}
          {stats && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total batches"
                value={stats.totalBatches}
                icon={Package}
                hint="All harvests you listed"
              />
              <StatCard
                label="Open batches"
                value={stats.openBatches}
                icon={Sprout}
                hint="Accepting pre-orders"
              />
              <StatCard
                label="Total kg sold"
                value={stats.totalKgSold}
                icon={TrendingUp}
                hint="Reserved by buyers"
              />
              <StatCard
                label="Total revenue"
                value={"BDT " + stats.totalRevenue.toLocaleString()}
                icon={Wallet}
                hint="From verified payments"
              />
            </div>
          )}

          {/* Activity: the table, or an empty state when nothing exists */}
          {batches.length === 0 ? (
            <EmptyState
              title="No batches yet"
              description="Create your first harvest batch to start receiving pre-orders."
              action={
                <Link href="/dashboard/operator/add-batch">
                  <Button>Add Batch</Button>
                </Link>
              }
            />
          ) : (
            <BatchActivityTable batches={batches.slice(0, 5)} />
          )}
        </>
      )}
    </div>
  );
}
