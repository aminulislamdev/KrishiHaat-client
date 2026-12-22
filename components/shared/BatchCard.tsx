import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays, MapPin, Scale, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Batch } from "@/lib/api/batches";
import { isHarvestExpired } from "@/lib/batch-eligibility";
import Image from "next/image";

// Format the harvest date safely (a bad value must not crash the card).
const formatHarvestDate = (value?: string) => {
  if (!value) return "Date to be announced";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date to be announced" : format(date, "d MMM yyyy");
};

// One harvest batch, used on the home page and the batches page.
// h-full keeps every card in a grid row the same height.
// harvestLabel is optional: the home page passes "Today"/"Tomorrow".
export function BatchCard({
  batch,
  harvestLabel,
}: {
  batch: Batch;
  harvestLabel?: string;
}) {
  const isSoldOut = (batch.availableKg ?? 0) === 0;
  // The harvest day is inclusive; from the next Dhaka day the batch is expired.
  const isExpired = batch.status === "open" && isHarvestExpired(batch.harvestDate);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
        {batch.image ? (
          // External hosts are allow-listed in next.config.ts, so the
          // optimizer stays on instead of falling back to a plain img.
          <Image
            src={batch.image}
            alt={batch.title ?? "Harvest batch"}
            width={800}
            height={600}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Sprout className="size-10" />
          </div>
        )}

        {isExpired ? (
          <Badge className="absolute top-3 right-3 bg-muted text-foreground">Expired</Badge>
        ) : (
          isSoldOut && (
            <Badge className="absolute top-3 right-3 bg-destructive text-white">Sold Out</Badge>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium text-primary">{batch.cropName ?? "Crop"}</p>

        <h3 className="line-clamp-2 font-heading text-lg leading-snug">
          {batch.title ?? "Untitled batch"}
        </h3>

        <p className="text-sm text-muted-foreground">{batch.farmName ?? "Farmer group"}</p>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {batch.district ?? "-"}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {harvestLabel ?? formatHarvestDate(batch.harvestDate)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Scale className="size-3.5" />
            {batch.availableKg ?? 0} kg left
          </span>
        </div>

        {/* mt-auto pushes the price row to the bottom of equal-height cards */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <p className="font-heading text-xl">
            BDT {(batch.pricePerKg ?? 0).toLocaleString()}
            <span className="text-sm text-muted-foreground"> /kg</span>
          </p>
          <Link
            href={`/batches/${batch._id}`}
            className={cn(buttonVariants({ variant: isSoldOut ? "outline" : "default", size: "sm" }))}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
