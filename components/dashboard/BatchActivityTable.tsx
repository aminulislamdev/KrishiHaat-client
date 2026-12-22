import Link from "next/link";
import { format } from "date-fns";
import type { Batch } from "@/lib/api/batches";
import { displayBatchStatus } from "@/lib/batch-eligibility";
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

// The operator's latest batches with their reserved capacity.
export function BatchActivityTable({ batches }: { batches: Batch[] }) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 p-5">
        <h2 className="font-heading text-lg">Recent Batch Activity</h2>
        <Link href="/dashboard/operator/my-batches" className="text-sm text-primary hover:underline">
          Manage batches
        </Link>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Harvest Date</TableHead>
              <TableHead>Reserved</TableHead>
              <TableHead>Price/kg</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {batches.map((batch) => {
              // Reserved kg = what buyers already took from this batch.
              const reservedKg = (batch.totalKg ?? 0) - (batch.availableKg ?? 0);

              return (
                <TableRow key={batch._id}>
                  <TableCell className="max-w-52 truncate font-medium">
                    {batch.title ?? "-"}
                  </TableCell>
                  <TableCell>{formatDate(batch.harvestDate)}</TableCell>
                  <TableCell>
                    {reservedKg} / {batch.totalKg ?? 0} kg
                  </TableCell>
                  <TableCell>BDT {(batch.pricePerKg ?? 0).toLocaleString()}</TableCell>
                  <TableCell>
                    <StatusBadge status={displayBatchStatus(batch)} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
