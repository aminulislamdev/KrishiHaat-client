import { format } from "date-fns";
import type { Batch } from "@/lib/api/batches";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/shared/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Format a date safely (a bad value must not crash the page).
const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

// The only status moves the backend allows (open→dispatched/cancelled,
// dispatched→delivered). The page confirms before calling the API.
export type BatchStatusAction = "dispatched" | "delivered" | "cancelled";

type BatchesTableProps = {
  batches: Batch[];
  onView: (id: string) => void;
  onEdit: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onStatusChange: (batch: Batch, status: BatchStatusAction) => void;
};

// The operator's batches: real table on desktop, cards on mobile.
export function BatchesTable({
  batches,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}: BatchesTableProps) {
  // The backend only allows editing an open batch.
  const renderActions = (batch: Batch, isMobile = false) => (
    <div className={isMobile ? "mt-3 flex flex-wrap gap-2" : "flex flex-wrap gap-1"}>
      <Button variant="ghost" size="sm" onClick={() => onView(batch._id)}>
        View
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={batch.status !== "open"}
        title={batch.status !== "open" ? "Only open batches can be edited" : undefined}
        onClick={() => onEdit(batch)}
      >
        Edit
      </Button>

      {/* Status actions mirror the backend state machine exactly. */}
      {batch.status === "open" && (
        <>
          <Button variant="outline" size="sm" onClick={() => onStatusChange(batch, "dispatched")}>
            Dispatch
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive"
            onClick={() => onStatusChange(batch, "cancelled")}
          >
            Cancel
          </Button>
        </>
      )}
      {batch.status === "dispatched" && (
        <Button variant="outline" size="sm" onClick={() => onStatusChange(batch, "delivered")}>
          Deliver
        </Button>
      )}

      <Button variant="destructive" size="sm" onClick={() => onDelete(batch)}>
        Delete
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Harvest Date</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Price/kg</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {batches.map((batch) => {
              const availableKg = batch.availableKg ?? 0;
              const totalKg = batch.totalKg ?? 0;

              return (
                <TableRow key={batch._id}>
                  <TableCell className="max-w-52">
                    <p className="truncate font-medium">{batch.title ?? "-"}</p>
                    <p className="truncate text-xs text-muted-foreground">{batch.cropName ?? "-"}</p>
                  </TableCell>
                  <TableCell>{formatDate(batch.harvestDate)}</TableCell>
                  <TableCell>
                    {availableKg} / {totalKg} kg
                  </TableCell>
                  <TableCell>BDT {(batch.pricePerKg ?? 0).toLocaleString()}</TableCell>
                  <TableCell>
                    <StatusBadge status={batch.status ?? "open"} />
                  </TableCell>
                  <TableCell>{renderActions(batch)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {batches.map((batch) => (
          <li key={batch._id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{batch.title ?? "-"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {batch.cropName ?? "-"}, {formatDate(batch.harvestDate)}
                </p>
              </div>
              <StatusBadge status={batch.status ?? "open"} />
            </div>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {batch.availableKg ?? 0} / {batch.totalKg ?? 0} kg available
              </span>
              <span className="font-medium">BDT {(batch.pricePerKg ?? 0).toLocaleString()}</span>
            </div>

            {renderActions(batch, true)}
          </li>
        ))}
      </ul>
    </>
  );
}
