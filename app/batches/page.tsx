import type { Metadata } from "next";
import { Suspense } from "react";
import { BatchesBrowser } from "@/components/batches/BatchesBrowser";
import { SkeletonCard } from "@/components/shared/SkeletonCard";

export const metadata: Metadata = {
  title: "Harvest Batches - KrishiHaat",
  description: "Browse open harvest batches from verified farmer groups across Bangladesh.",
};

// useSearchParams (inside BatchesBrowser) needs a Suspense boundary,
// so the page streams skeletons while the browser state loads.
export default function BatchesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl">Harvest Batches</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Fresh pre-orders from verified farmer groups across Bangladesh.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        }
      >
        <BatchesBrowser />
      </Suspense>
    </div>
  );
}
