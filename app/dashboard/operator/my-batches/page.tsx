"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { EditBatchDialog } from "@/components/dashboard/EditBatchDialog";
import {
  OperatorBatchCard,
  type BatchStatusAction,
} from "@/components/dashboard/OperatorBatchCard";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { deleteBatch, updateBatchStatus, type Batch } from "@/lib/api/batches";
import { getOperatorBatches, type OperatorBatchesResult } from "@/lib/api/operator";
import { getToken } from "@/lib/auth-client";
import { BATCH_STATUSES } from "@/lib/constants";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "harvest-soonest", label: "Harvest: soonest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

// My Batches: the operator's own harvests as a card grid. Every card opens
// its details page; search, filters, sorting and paging run on the server.
export default function MyBatchesPage() {
  const [result, setResult] = useState<OperatorBatchesResult | null>(null);
  const [status, setStatus] = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Dialog state.
  const [editBatch, setEditBatch] = useState<Batch | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Which batch is waiting for which status change (confirmed in a modal).
  const [statusTarget, setStatusTarget] = useState<{
    batch: Batch;
    status: BatchStatusAction;
  } | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      Promise.resolve().then(() => {
        if (!isCancelled) {
          setError("Please log in again to see your batches.");
          setIsLoading(false);
        }
      });
      return () => {
        isCancelled = true;
      };
    }

    // Defer state updates until after the effect body to avoid cascading renders.
    Promise.resolve()
      .then(() => {
        if (isCancelled) return;
        setIsLoading(true);
        setError(null);
        return getOperatorBatches(token, {
          status: status || undefined,
          page,
          search: search || undefined,
          sort,
        });
      })
      .then((data) => {
        if (!isCancelled && data) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load your batches");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [status, search, sort, page, reloadKey]);

  const batches = result?.batches ?? [];
  const hasFilters = Boolean(status || search);

  // Bump the key to fetch the list again after an edit, delete or status change.
  const refresh = () => setReloadKey((key) => key + 1);

  // The modal text for the pending status change (null when nothing is pending).
  const statusCopy =
    statusTarget?.status === "dispatched"
      ? {
          title: "Mark this batch as dispatched?",
          description:
            "The batch leaves the farm and every confirmed order of this batch moves to dispatched. This cannot be undone.",
          confirm: "Dispatch batch",
        }
      : statusTarget?.status === "delivered"
        ? {
            title: "Mark this batch as delivered?",
            description:
              "Every dispatched order of this batch is marked delivered. This is the final state of the batch.",
            confirm: "Mark delivered",
          }
        : statusTarget?.status === "cancelled"
          ? {
              title: "Cancel this batch?",
              description:
                "Unpaid reservations are released and confirmed orders are cancelled with their payments marked Refund Pending, because the money must be refunded. This cannot be undone.",
              confirm: "Cancel batch",
            }
          : null;

  // The backend re-checks ownership, the current status and the allowed
  // transitions, so a stale card can never force an invalid change.
  const handleStatusChange = async () => {
    if (!statusTarget) return;

    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    const { batch, status: nextStatus } = statusTarget;

    setIsUpdatingStatus(true);
    try {
      await updateBatchStatus(token, batch._id, nextStatus);
      toast.success(`Batch marked ${nextStatus}`);
      setStatusTarget(null);
      refresh();
    } catch (err) {
      // e.g. 400 "Cannot change a batch from delivered to dispatched"
      toast.error(err instanceof Error ? err.message : "Could not update the batch status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsDeleting(true);
    try {
      await deleteBatch(token, deleteTarget._id);
      toast.success("Batch deleted");
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      // e.g. 409 "This batch has confirmed orders and cannot be deleted"
      toast.error(err instanceof Error ? err.message : "Could not delete the batch");
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setPage(1);
    setStatus("");
    setSearch("");
    setSearchText("");
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: search, filters, sort and the create action */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearch(searchText.trim());
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search by batch title or crop..."
              className="pl-9"
              aria-label="Search batches"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              className="sm:w-44"
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              {BATCH_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))}
            </Select>

            <Select
              value={sort}
              onChange={(event) => {
                setPage(1);
                setSort(event.target.value);
              }}
              className="sm:w-48"
              aria-label="Sort batches"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <Link href="/dashboard/operator/add-batch">
            <Button className="w-full gap-2 sm:w-auto">
              <Plus className="size-4" /> Add Batch
            </Button>
          </Link>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-96 rounded-xl" />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load your batches"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {/* Empty: no batches at all, or no match for the filters */}
      {!isLoading && !error && batches.length === 0 && (
        hasFilters ? (
          <EmptyState
            title="No batches match your filters"
            description="Try another search term or status."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No batches yet"
            description="Create your first harvest batch to start receiving pre-orders."
            action={
              <Link href="/dashboard/operator/add-batch">
                <Button>Add Batch</Button>
              </Link>
            }
          />
        )
      )}

      {/* Results: full card grid */}
      {!isLoading && !error && batches.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <OperatorBatchCard
              key={batch._id}
              batch={batch}
              onEdit={setEditBatch}
              onDelete={setDeleteTarget}
              onStatusChange={(target, nextStatus) =>
                setStatusTarget({ batch: target, status: nextStatus })
              }
            />
          ))}
        </div>
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}

      {/* Dialogs */}
      <EditBatchDialog
        batch={editBatch}
        onClose={() => setEditBatch(null)}
        onSaved={() => {
          setEditBatch(null);
          refresh();
        }}
      />

      <ConfirmModal
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={statusCopy?.title ?? "Update batch status?"}
        description={statusCopy?.description}
        confirmLabel={isUpdatingStatus ? "Updating..." : (statusCopy?.confirm ?? "Confirm")}
        onConfirm={handleStatusChange}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this batch?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be hidden from the app. Its orders and payment history are kept. This only works while the batch has no confirmed orders or active reservations.`
            : undefined
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        onConfirm={handleDelete}
      />
    </div>
  );
}
