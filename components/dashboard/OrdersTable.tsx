import Link from "next/link";
import { format } from "date-fns";
import type { Order } from "@/lib/api/orders";
import { Button } from "@/components/shared/Button";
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

// Short readable order reference, e.g. #A1B2C3 (the full id stays in the tooltip).
const shortId = (id: string) => "#" + id.slice(-6).toUpperCase();

type OrdersTableProps = {
  orders: Order[];
  // Optional: the orders page passes this to retry an unfinished checkout.
  onRetryPayment?: (order: Order) => void;
  payingOrderId?: string | null;
};

// The buyer's order list: a real table on desktop, cards on mobile.
export function OrdersTable({ orders, onRetryPayment, payingOrderId }: OrdersTableProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Harvest Batch</TableHead>
              <TableHead>Harvest Date</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="font-mono text-xs" title={order._id}>
                  {shortId(order._id)}
                </TableCell>
                <TableCell className="max-w-52 truncate font-medium">
                  {order.batchTitle ?? "-"}
                </TableCell>
                <TableCell>{formatDate(order.harvestDate)}</TableCell>
                <TableCell>{order.quantityKg ?? 0} kg</TableCell>
                <TableCell>BDT {(order.totalAmount ?? 0).toLocaleString()}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={order.status ?? "pending"} />
                    <StatusBadge status={order.paymentStatus ?? "unpaid"} />
                  </div>
                  {order.status === "failed" && (
                    <Link
                      href={`/payment/fail?order_id=${order._id}`}
                      className="mt-1 inline-block text-xs font-medium text-primary hover:underline"
                    >
                      Payment details
                    </Link>
                  )}
                  {onRetryPayment && order.status === "pending" && order.paymentStatus === "unpaid" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-1"
                      disabled={payingOrderId === order._id}
                      onClick={() => onRetryPayment(order)}
                    >
                      {payingOrderId === order._id ? "Opening..." : "Pay now"}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 p-4 md:hidden">
        {orders.map((order) => (
          <li key={order._id} className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{order.batchTitle ?? "-"}</p>
                <p className="text-xs text-muted-foreground">
                  {shortId(order._id)}, {formatDate(order.harvestDate)}
                </p>
              </div>
              <StatusBadge status={order.status ?? "pending"} />
            </div>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span>{order.quantityKg ?? 0} kg</span>
              <span className="font-medium">BDT {(order.totalAmount ?? 0).toLocaleString()}</span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <StatusBadge status={order.paymentStatus ?? "unpaid"} />
              {order.status === "failed" && (
                <Link
                  href={`/payment/fail?order_id=${order._id}`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Payment details
                </Link>
              )}
            </div>

            {onRetryPayment && order.status === "pending" && order.paymentStatus === "unpaid" && (
              <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full"
                disabled={payingOrderId === order._id}
                onClick={() => onRetryPayment(order)}
              >
                {payingOrderId === order._id ? "Opening payment..." : "Pay now"}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
