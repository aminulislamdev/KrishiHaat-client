import { format } from "date-fns";
import type { Batch } from "@/lib/api/batches";
import { displayBatchStatus } from "@/lib/batch-eligibility";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Format a date safely (a bad value must not crash the table).
const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

const shortId = (id: string) => "#" + id.slice(-6).toUpperCase();

// Read-only monitor of every batch on the platform.
export function AdminBatchesTable({ batches }: { batches: Batch[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Farm operator</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Harvest</TableHead>
              <TableHead>Reserved / total</TableHead>
              <TableHead>Price / kg</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {batches.map((batch) => {
              const totalKg = batch.totalKg ?? 0;
              const availableKg = batch.availableKg ?? 0;

              return (
                <TableRow key={batch._id}>
                  <TableCell className="max-w-52">
                    <p className="truncate font-medium">{batch.title ?? "-"}</p>
                    <p className="font-mono text-xs text-muted-foreground" title={batch._id}>
                      {shortId(batch._id)}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-40 truncate">{batch.farmName ?? "-"}</TableCell>
                  <TableCell>{batch.district ?? "-"}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(batch.harvestDate)}
                  </TableCell>
                  <TableCell>
                    {totalKg - availableKg} / {totalKg} kg
                  </TableCell>
                  <TableCell>BDT {(batch.pricePerKg ?? 0).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge status={displayBatchStatus(batch)} />
                      {availableKg === 0 && (
                        <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
                          Sold out
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {batches.map((batch) => {
          const totalKg = batch.totalKg ?? 0;
          const availableKg = batch.availableKg ?? 0;

          return (
            <li key={batch._id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{batch.title ?? "-"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {batch.farmName ?? "-"}, {batch.district ?? "-"}
                  </p>
                </div>
                <StatusBadge status={displayBatchStatus(batch)} />
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {totalKg - availableKg} / {totalKg} kg reserved
                </span>
                <span className="font-medium">BDT {(batch.pricePerKg ?? 0).toLocaleString()}</span>
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Harvest: {formatDate(batch.harvestDate)}
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
