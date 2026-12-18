"use client";

import { useEffect, useState } from "react";
import { Package, Sprout, Tags } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches } from "@/lib/api/batches";
import { getCrops } from "@/lib/api/crops";

type Snapshot = {
  activeCrops: number;
  categories: number;
  openHarvests: number;
};

// Shows live marketplace numbers from the real API.
// Nothing here is hardcoded: an empty database shows an empty state.
export function MarketplaceSnapshot() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      try {
        // Two real API calls in parallel: crops and the open batch count.
        // limit=1 is enough because we only need the "total" number.
        const [crops, batches] = await Promise.all([getCrops(), getBatches({ limit: 1 })]);
        if (isCancelled) return;

        setSnapshot({
          activeCrops: crops.length,
          categories: new Set(crops.map((crop) => crop.category)).size,
          openHarvests: batches.total,
        });
      } catch (err) {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load marketplace numbers");
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      isCancelled = true;
    };
  }, []);

  // No data at all means the marketplace is still empty.
  const isEmpty = !snapshot || (snapshot.activeCrops === 0 && snapshot.openHarvests === 0);

  const stats = snapshot
    ? [
        { icon: Sprout, label: "Active crops", value: snapshot.activeCrops },
        { icon: Tags, label: "Crop categories", value: snapshot.categories },
        { icon: Package, label: "Open harvests", value: snapshot.openHarvests },
      ]
    : [];

  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl sm:text-4xl">The marketplace right now</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Live numbers from the KrishiHaat API, not a marketing claim.
        </p>

        {isLoading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="mt-8">
            <EmptyState title="Could not load the numbers" description={error} />
          </div>
        )}

        {!isLoading && !error && isEmpty && (
          <div className="mt-8">
            <EmptyState
              title="The marketplace is just getting started"
              description="Crops and harvest batches will appear here as soon as they are listed."
            />
          </div>
        )}

        {!isLoading && !error && !isEmpty && (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-6">
                <stat.icon className="size-5 text-primary" />
                <p className="mt-3 font-heading text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
