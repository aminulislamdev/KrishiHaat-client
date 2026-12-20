"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { BATCH_SORT_OPTIONS, CROP_CATEGORIES, DISTRICTS } from "@/lib/constants";

type BatchFiltersProps = {
  search: string;
  category: string;
  district: string;
  sort: string;
  // The parent owns the URL, so filters only report what changed.
  onFilterChange: (changes: Record<string, string>) => void;
  onClear: () => void;
};

// Search, category, district and sort controls.
// All of this runs on the server (Challenge 1), we only build the query.
export function BatchFilters({
  search,
  category,
  district,
  sort,
  onFilterChange,
  onClear,
}: BatchFiltersProps) {
  // Local text state: typing should not push a new URL on every keystroke.
  const [searchText, setSearchText] = useState(search);

  // Keep the input in sync when the URL changes (back button, clear, ...).
  useEffect(() => {
    setSearchText(search);
  }, [search]);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onFilterChange({ search: searchText.trim() });
  };

  // Sort is an ordering, not a filter: it does not make the list "filtered".
  const hasFilters = Boolean(search || category || district);

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={submitSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by batch title or crop name"
            className="pl-9"
            aria-label="Search harvest batches"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <Select
          value={category}
          onChange={(event) => onFilterChange({ category: event.target.value })}
          aria-label="Filter by crop category"
        >
          <option value="">All categories</option>
          {CROP_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          value={district}
          onChange={(event) => onFilterChange({ district: event.target.value })}
          aria-label="Filter by district"
        >
          <option value="">All districts</option>
          {DISTRICTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          value={sort}
          onChange={(event) => onFilterChange({ sort: event.target.value })}
          aria-label="Sort batches"
        >
          {BATCH_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        {hasFilters && (
          <Button type="button" variant="ghost" onClick={onClear} className="gap-1">
            <X className="size-4" /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
