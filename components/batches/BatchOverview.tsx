import { format } from "date-fns";
import Image from "next/image";
import { CalendarDays, MapPin, Package, Scale, Store, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Batch } from "@/lib/api/batches";
import { displayBatchStatus } from "@/lib/batch-eligibility";


// Format a date safely (a bad value must not crash the page).
const formatDate = (value?: string) => {
  if (!value) return "To be announced";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "To be announced" : format(date, "d MMM yyyy");
};

// The read-only part of the batch details page:
// image, description, key numbers, availability and the operator.
export function BatchOverview({ batch }: { batch: Batch }) {
  const availableKg = batch.availableKg ?? 0;
  const totalKg = batch.totalKg ?? 0;

  // How much of the harvest is still available (0 - 100).
  const availablePercent = totalKg > 0 ? Math.min(100, Math.max(0, (availableKg / totalKg) * 100)) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl bg-muted">
        {batch.image ? (
          // Plain img: images come from external hosts (ImgBB, ...).
          <Image
          fill
            src={batch.image}
            alt={batch.title ?? "Harvest batch"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Package className="size-12" />
          </div>
        )}

        <div className="absolute top-4 left-4 flex gap-2">
          {batch.status && <StatusBadge status={displayBatchStatus(batch)} />}
          {availableKg === 0 && <Badge className="bg-destructive text-white">Sold Out</Badge>}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-primary">
          {batch.cropName ?? "Crop"}
          {batch.category ? ` (${batch.category})` : ""}
        </p>
        <h1 className="mt-1 font-heading text-3xl sm:text-4xl">{batch.title ?? "Harvest batch"}</h1>
        {batch.description && (
          <p className="mt-3 leading-relaxed text-muted-foreground">{batch.description}</p>
        )}
      </div>

      {/* Key numbers */}
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-3">
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5" /> District
          </dt>
          <dd className="mt-1 font-medium">{batch.district ?? "-"}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" /> Harvest date
          </dt>
          <dd className="mt-1 font-medium">{formatDate(batch.harvestDate)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <Scale className="size-3.5" /> Price per kg
          </dt>
          <dd className="mt-1 font-medium">BDT {(batch.pricePerKg ?? 0).toLocaleString()}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <Package className="size-3.5" /> Minimum order
          </dt>
          <dd className="mt-1 font-medium">{batch.minOrderKg ?? 0} kg</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <Truck className="size-3.5" /> Delivery charge
          </dt>
          <dd className="mt-1 font-medium">BDT {(batch.deliveryCharge ?? 0).toLocaleString()}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            <Scale className="size-3.5" /> Available
          </dt>
          <dd className="mt-1 font-medium">
            {availableKg} of {totalKg} kg
          </dd>
        </div>
      </dl>

      {/* Availability bar */}
      <div>
        <div className="flex justify-between text-sm">
          <span className="font-medium">Availability</span>
          <span className="text-muted-foreground">
            {availableKg} kg left of {totalKg} kg
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${availablePercent}%` }} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {Math.round(availablePercent)}% still available
        </p>
      </div>

      {/* Operator summary */}
      <div className="flex items-center gap-4 rounded-xl border border-border bg-secondary/40 p-5">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary/20 text-primary">
          <Store className="size-5" />
        </span>
        <div>
          <p className="font-medium">{batch.farmName || "Farmer group"}</p>
          <p className="text-sm text-muted-foreground">
            {batch.operatorName ?? "Operator"}
            {batch.district ? `, ${batch.district}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
