"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BatchCard } from "@/components/shared/BatchCard";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { getBatches, type BatchesResult } from "@/lib/api/batches";
import { BatchFilters } from "./BatchFilters";
import { PaginationControls } from "./PaginationControls";

const PAGE_SIZE = 9;

// The batches page logic: URL state -> API request -> grid + pagination.
// Keeping the state in the URL means reload or back keeps the same results.
export function BatchesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read the current filters from the URL.
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  // The newest sort is the default, so the URL can stay clean without it.
  const sort = searchParams.get("sort") ?? "newest";
  // The API rejects malformed paging values, so a hand-edited URL falls
  // back to page 1 instead of forwarding "2.5" or "-3".
  const pageParam = Number(searchParams.get("page"));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const [result, setResult] = useState<BatchesResult | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestKey = JSON.stringify([search, category, district, sort, page]);
  const isLoading = loadedKey !== requestKey;

  useEffect(() => {
    let isCancelled = false;

    // The server does search + filter + sort + pagination (Challenge 1 and 3).
    getBatches({ search, category, district, sort, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!isCancelled) {
          setResult(data);
          setError(null);
          setLoadedKey(requestKey);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load harvests");
          setLoadedKey(requestKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [search, category, district, sort, page, requestKey]);

  // Write one or more filter changes into the URL.
  const updateUrl = (changes: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(changes).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });

    // Any filter change goes back to page 1,
    // because the old page may not exist with the new filter.
    params.delete("page");

    router.push(`${pathname}?${params.toString()}`);
  };

  const goToPage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.push(`${pathname}?${params.toString()}`);
  };

  const hasFilters = Boolean(search || category || district);

  return (
    <div className="flex flex-col gap-8">
      <BatchFilters
        search={search}
        category={category}
        district={district}
        sort={sort}
        onFilterChange={updateUrl}
        onClear={() => router.push(pathname)}
      />

      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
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

      {!isLoading && !error && result && result.batches.length === 0 && (
        <EmptyState
          title={hasFilters ? "No batches match your filters" : "No open harvests yet"}
          description={
            hasFilters
              ? "Try another search term, category or district."
              : "New batches appear here as soon as farmer groups list them."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={() => router.push(pathname)}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && result && result.batches.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">
            {result.total} harvest {result.total === 1 ? "batch" : "batches"} found
          </p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.batches.map((batch) => (
              <BatchCard key={batch._id} batch={batch} />
            ))}
          </div>

          <PaginationControls
            page={result.page}
            totalPages={result.totalPages}
            onPageChange={goToPage}
          />
        </>
      )}
    </div>
  );
}
