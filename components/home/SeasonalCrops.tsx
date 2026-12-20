"use client";

import { useEffect, useState } from "react";
import { Sprout } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getCrops, type Crop } from "@/lib/api/crops";
import Image from "next/image";

// Shows a few active crops from the API.
// The crop list is master data created by the admin - never hardcoded.
export function SeasonalCrops() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    getCrops()
      .then((data) => {
        if (!isCancelled) setCrops(data.slice(0, 6)); // "a few" is enough here
      })
      .catch((err) => {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load crops");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-heading text-3xl sm:text-4xl">Crops in Season</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        What farmers are growing right now across the KrishiHaat network.
      </p>

      {isLoading && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-8">
          <EmptyState title="Could not load crops" description={error} />
        </div>
      )}

      {!isLoading && !error && crops.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="No crops listed yet"
            description="The admin adds crops before farmer groups can create batches."
          />
        </div>
      )}

      {!isLoading && !error && crops.length > 0 && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {crops.map((crop) => (
            <li
              key={crop._id}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
            >
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                {crop.image ? (
                  <Image
                    src={crop.image}
                    alt={crop.name}
                    width={48}
                    height={48}
                    className="size-full object-cover"
                  />
                ) : (
                  <Sprout className="size-5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{crop.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {crop.category}
                  {crop.season ? `, ${crop.season}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
