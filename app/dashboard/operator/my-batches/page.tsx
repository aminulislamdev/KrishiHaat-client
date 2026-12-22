"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { BatchesTable, type BatchStatusAction } from "@/components/dashboard/BatchesTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { EditBatchDialog } from "@/components/dashboard/EditBatchDialog";
import { ViewBatchDialog } from "@/components/dashboard/ViewBatchDialog";
import { Button } from "@/components/shared/Button";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { deleteBatch, updateBatchStatus, type Batch } from "@/lib/api/batches";
import { getOperatorBatches, type OperatorBatchesResult } from "@/lib/api/operator";
import { getToken } from "@/lib/auth-client";
import { BATCH_STATUSES } from "@/lib/constants";

// My Batches: the operator's own harvests with View, Edit and Delete.
// Only the status filter exists on the API, so no search or pagination here.
export default function MyBatchesPage() {
  const [result, setResult] = useState<OperatorBatchesResult | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Dialog state: which batch is open in which dialog.
  const [viewBatchId, setViewBatchId] = useState<string | null>(null);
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
        // The status filter and paging run on the server (?status=&page=).
        return getOperatorBatches(token, status || undefined, page);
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
  }, [status, page, reloadKey]);

  const batches = result?.batches ?? [];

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
                "Confirmed orders will be cancelled and their payments marked Refund Pending, because the money must be refunded. This cannot be undone.",
              confirm: "Cancel batch",
            }
          : null;

  // The backend re-checks ownership, the current status and the allowed
  // transitions, so a stale table can never force an invalid change.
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

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
          className="sm:w-48"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {BATCH_STATUSES.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </Select>

        <Link href="/dashboard/operator/add-batch">
          <Button className="w-full gap-2 sm:w-auto">
            <Plus className="size-4" /> Add Batch
          </Button>
        </Link>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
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

      {/* Empty: no batches at all, or no match for the status filter */}
      {!isLoading && !error && batches.length === 0 &&
        (status ? (
          <EmptyState
            title="No batches with this status"
            description="Try another status filter."
            action={
              <Button variant="outline" onClick={() => setStatus("")}>
                Clear filter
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
        ))}

      {/* Results */}
      {!isLoading && !error && batches.length > 0 && (
        <BatchesTable
          batches={batches}
          onView={setViewBatchId}
          onEdit={setEditBatch}
          onDelete={setDeleteTarget}
          onStatusChange={(batch, nextStatus) => setStatusTarget({ batch, status: nextStatus })}
        />
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}

      {/* Dialogs */}
      <ViewBatchDialog batchId={viewBatchId} onClose={() => setViewBatchId(null)} />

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
            ? `"${deleteTarget.title}" will be removed permanently. This only works while the batch has no confirmed orders.`
            : undefined
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        onConfirm={handleDelete}
      />
    </div>
  );
}
