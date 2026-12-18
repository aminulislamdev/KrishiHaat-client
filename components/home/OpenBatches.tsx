"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { BatchCard } from "@/components/shared/BatchCard";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { getBatches, type Batch } from "@/lib/api/batches";

// Latest open harvests for the home page - real API data, limit 6.
export function OpenBatches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // The flag avoids setting state if the component unmounts mid-request.
    let isCancelled = false;

    const load = async () => {
      try {
        const result = await getBatches({ limit: 6 });
        if (!isCancelled) setBatches(result.batches);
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
              <BatchCard batch={batch} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
