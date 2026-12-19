"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { Batch } from "@/lib/api/batches";
import { getOperatorBatch } from "@/lib/api/operator";
import { getToken } from "@/lib/auth-client";

// Format a date safely (a bad value must not crash the dialog).
const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

// Read-only batch details, loaded from GET /api/operator/batches/:id.
export function ViewBatchDialog({ batchId, onClose }: { batchId: string | null; onClose: () => void }) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!batchId) return;

    const token = getToken();
    if (!token) {
      setError("Please log in again.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setBatch(null);

    getOperatorBatch(token, batchId)
      .then(setBatch)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load the batch")
      )
      .finally(() => setIsLoading(false));
  }, [batchId]);

  return (
    <Dialog
      open={Boolean(batchId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Batch details</DialogTitle>
          <DialogDescription>A read-only view of your harvest batch.</DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        )}

        {!isLoading && error && <p className="text-sm text-destructive">{error}</p>}

        {!isLoading && !error && batch && (
          <div className="flex flex-col gap-4">
            {batch.image && (
              <img
                src={batch.image}
                alt={batch.title ?? "Harvest batch"}
                className="aspect-[16/9] w-full rounded-lg object-cover"
              />
            )}

            <div>
              <p className="font-heading text-lg">{batch.title}</p>
              <p className="text-sm text-muted-foreground">
                {batch.cropName} ({batch.category})
              </p>
              <div className="mt-2">
                <StatusBadge status={batch.status ?? "open"} />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">District</dt>
                <dd className="font-medium">{batch.district ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Harvest date</dt>
                <dd className="font-medium">{formatDate(batch.harvestDate)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Price per kg</dt>
                <dd className="font-medium">BDT {(batch.pricePerKg ?? 0).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Minimum order</dt>
                <dd className="font-medium">{batch.minOrderKg ?? 0} kg</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Delivery charge</dt>
                <dd className="font-medium">BDT {(batch.deliveryCharge ?? 0).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Available</dt>
                <dd className="font-medium">
                  {batch.availableKg ?? 0} / {batch.totalKg ?? 0} kg
                </dd>
              </div>
            </dl>

            {batch.description && (
              <p className="text-sm text-muted-foreground">{batch.description}</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
