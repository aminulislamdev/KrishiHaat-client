"use client";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/shared/Button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Batch } from "@/lib/api/batches";
import { displayBatchStatus } from "@/lib/batch-eligibility";

// Same whitelist as the backend state machine.
export type BatchStatusAction = "dispatched" | "delivered" | "cancelled";

type OperatorBatchCardProps = {
  batch: Batch;
  onEdit: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onStatusChange: (batch: Batch, status: BatchStatusAction) => void;
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

const kg = (value?: number) => `${(value ?? 0).toLocaleString()} kg`;

// One operator batch. The WHOLE card navigates: a transparent Link overlay
// covers it, while the action buttons sit above that overlay (z-20) so they
// stay independently clickable. The link is a real anchor for keyboard users.
export function OperatorBatchCard({
  batch,
  onEdit,
  onDelete,
  onStatusChange,
}: OperatorBatchCardProps) {
  const totalKg = batch.totalKg ?? 0;
  const availableKg = batch.availableKg ?? 0;
  const reservedKg = batch.reservedKg ?? totalKg - availableKg;
  const confirmedKg = batch.confirmedKg ?? 0;
  const effectiveStatus = displayBatchStatus(batch);
  const isExpired = effectiveStatus === "expired";
  const isSoldOut = availableKg === 0;
  const isOpen = batch.status === "open";

  const stats = [
    { label: "Total", value: kg(totalKg) },
    { label: "Reserved", value: kg(reservedKg) },
    { label: "Confirmed", value: kg(confirmedKg) },
    { label: "Available", value: kg(availableKg) },
  ];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      {/* Full-card navigation. It is above the content but below the actions. */}
      <Link
        href={`/dashboard/operator/my-batches/${batch._id}`}
        aria-label={`Open ${batch.title ?? "harvest batch"}`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none"
      />

      <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
        {batch.image ? (
          <Image
            src={batch.image}
            alt={batch.title ?? "Harvest batch"}
            width={800}
            height={600}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Package className="size-10" />
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1">
          <StatusBadge status={effectiveStatus} />
          {isSoldOut && !isExpired && (
            <Badge className="bg-destructive text-white">Sold out</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-medium text-primary">{batch.cropName ?? "Crop"}</p>
          <h3 className="mt-1 line-clamp-2 font-heading text-lg leading-snug">
            {batch.title ?? "Untitled batch"}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Harvest: {formatDate(batch.harvestDate)}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-2 rounded-lg bg-secondary/40 p-3 text-sm sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="font-medium">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-auto font-heading text-xl">
          BDT {(batch.pricePerKg ?? 0).toLocaleString()}
          <span className="text-sm text-muted-foreground"> /kg</span>
        </p>
      </div>

      {/* Actions sit above the overlay; the container stays click-through. */}
      <div className="pointer-events-none relative z-20 flex flex-wrap gap-2 border-t border-border p-4">
        <Button
          variant="outline"
          size="sm"
          className="pointer-events-auto"
          disabled={!isOpen}
          title={!isOpen ? "Only open batches can be edited" : undefined}
          onClick={() => onEdit(batch)}
        >
          Edit
        </Button>

        {isOpen && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="pointer-events-auto"
              onClick={() => onStatusChange(batch, "dispatched")}
            >
              Dispatch
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="pointer-events-auto text-destructive"
              onClick={() => onStatusChange(batch, "cancelled")}
            >
              Cancel
            </Button>
          </>
        )}

        {batch.status === "dispatched" && (
          <Button
            variant="outline"
            size="sm"
            className="pointer-events-auto"
            onClick={() => onStatusChange(batch, "delivered")}
          >
            Deliver
          </Button>
        )}

        <Button
          variant="destructive"
          size="sm"
          className="pointer-events-auto"
          onClick={() => onDelete(batch)}
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
