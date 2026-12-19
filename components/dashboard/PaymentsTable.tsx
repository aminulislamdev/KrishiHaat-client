import { format } from "date-fns";
import type { PaymentRecord } from "@/lib/api/payments";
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

// The buyer's payment records: a table on desktop, cards on mobile.
export function PaymentsTable({ payments }: { payments: PaymentRecord[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Crop</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment._id}>
                <TableCell className="max-w-40 truncate font-mono text-xs" title={payment.tranId}>
                  {payment.tranId ?? "-"}
                </TableCell>
                <TableCell className="max-w-40 truncate font-medium">
                  {payment.cropName ?? "-"}
                </TableCell>
                <TableCell className="capitalize">{payment.cardType ?? "-"}</TableCell>
                <TableCell>BDT {(payment.amount ?? 0).toLocaleString()}</TableCell>
                <TableCell>
                  <StatusBadge status={payment.status ?? "CANCELLED"} />
                </TableCell>
                <TableCell>{formatDate(payment.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 p-4 md:hidden">
        {payments.map((payment) => (
          <li key={payment._id} className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{payment.cropName ?? "-"}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {payment.tranId ?? "-"}
                </p>
              </div>
              <StatusBadge status={payment.status ?? "CANCELLED"} />
            </div>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="capitalize text-muted-foreground">{payment.cardType ?? "-"}</span>
              <span className="font-medium">BDT {(payment.amount ?? 0).toLocaleString()}</span>
            </div>

            <p className="mt-1 text-xs text-muted-foreground">{formatDate(payment.createdAt)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
