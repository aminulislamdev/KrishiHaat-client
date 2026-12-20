"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { motion } from "motion/react";
import { BatchCard } from "@/components/shared/BatchCard";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { getBatches, type Batch } from "@/lib/api/batches";

const DAY = 24 * 60 * 60 * 1000;

// Midnight of a date, so two batches on the same day compare equal.
const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// 0 = today, 1 = tomorrow, negative = already past.
// A missing or broken date goes to the end instead of crashing.
const dayOffset = (value?: string): number => {
  if (!value) return Number.POSITIVE_INFINITY;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return Math.round((startOfDay(date) - startOfDay(new Date())) / DAY);
};

// The home shows six: up to five from today, one from tomorrow,
// then the next upcoming days fill any gap.
const pickHomeBatches = (all: Batch[]): Batch[] => {
  const today = all.filter((batch) => dayOffset(batch.harvestDate) === 0).slice(0, 5);
  const tomorrow = all.filter((batch) => dayOffset(batch.harvestDate) === 1).slice(0, 1);
  const picked = [...today, ...tomorrow];

  if (picked.length < 6) {
    const used = new Set(picked.map((batch) => batch._id));
    const upcoming = all
      .filter((batch) => !used.has(batch._id))
      .sort(
        (a, b) =>
          new Date(a.harvestDate ?? 0).getTime() - new Date(b.harvestDate ?? 0).getTime()
      );
    picked.push(...upcoming.slice(0, 6 - picked.length));
  }

  return picked;
};

// A short human label for the card ("Today", "Tomorrow", or a date).
const harvestLabel = (value?: string): string => {
  const offset = dayOffset(value);
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (!value) return "Date to be announced";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date to be announced";
  return format(date, offset > 1 ? "d MMM" : "d MMM yyyy");
};

// Open harvests for the home page - real API data, grouped by harvest date.
export function OpenBatches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // The flag avoids setting state if the component unmounts mid-request.
    let isCancelled = false;

    const load = async () => {
      try {
        // One page holds every open batch; grouping happens here because
        // the public API has no "harvest day" filter.
        const result = await getBatches({ sort: "harvest-soonest", limit: 50 });
        if (!isCancelled) setBatches(pickHomeBatches(result.batches));
      } catch (err) {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load harvests");
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-3xl sm:text-4xl">Open Harvest Batches</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Reserve your share before the harvest is picked.
          </p>
        </div>
        <Link href="/batches" className="text-sm font-medium text-primary hover:underline">
          See all batches
        </Link>
      </div>

      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          title="Could not load harvests"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && batches.length === 0 && (
        <EmptyState
          title="No open harvests yet"
          description="New batches appear here as soon as farmer groups list them."
        />
      )}

      {!isLoading && !error && batches.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((batch, index) => (
            <motion.div
              key={batch._id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="h-full"
            >
              <BatchCard batch={batch} harvestLabel={harvestLabel(batch.harvestDate)} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
