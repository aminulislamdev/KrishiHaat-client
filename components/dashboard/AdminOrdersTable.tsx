import Link from "next/link";
import { format } from "date-fns";
import type { Order } from "@/lib/api/orders";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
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

const formatTaka = (value?: number) => `৳${(value ?? 0).toLocaleString("en-BD")}`;
const shortId = (id: string) => "#" + id.slice(-6).toUpperCase();
const detailsHref = (id: string) => `/dashboard/admin/orders/${id}`;

// Read-only list of every order on the platform.
// Admins can look, never change anything here.
export function AdminOrdersTable({ orders }: { orders: Order[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Batch / operator</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="max-w-40">
                  <Link
                    href={detailsHref(order._id)}
                    title={order._id}
                    className="font-medium hover:text-primary"
                  >
                    {shortId(order._id)}
                  </Link>
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {order.tranId ?? "-"}
                  </p>
                </TableCell>

                <TableCell className="max-w-44">
                  <p className="truncate font-medium">{order.buyerName ?? "-"}</p>
                  <p className="truncate text-xs text-muted-foreground">{order.buyerEmail ?? "-"}</p>
                </TableCell>

                <TableCell className="max-w-44">
                  <p className="truncate">{order.batchTitle ?? "-"}</p>
                  <p className="truncate text-xs text-muted-foreground">{order.farmName ?? "-"}</p>
                </TableCell>

                <TableCell>{formatTaka(order.totalAmount)}</TableCell>

                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={order.status ?? "pending"} />
                    <StatusBadge status={order.paymentStatus ?? "unpaid"} />
                  </div>
                </TableCell>

                <TableCell className="text-muted-foreground">
                  {formatDate(order.createdAt)}
                </TableCell>

                <TableCell className="text-right">
                  <Link
                    href={detailsHref(order._id)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {orders.map((order) => (
          <li key={order._id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{shortId(order._id)}</p>
                <p className="truncate text-xs text-muted-foreground">{order.tranId ?? "-"}</p>
              </div>
              <StatusBadge status={order.status ?? "pending"} />
            </div>

            <dl className="mt-3 flex flex-col gap-1 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Buyer</dt>
                <dd className="min-w-0 truncate text-right">{order.buyerName ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Batch</dt>
                <dd className="min-w-0 truncate text-right">{order.batchTitle ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Operator</dt>
                <dd className="min-w-0 truncate text-right">{order.farmName ?? "-"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="text-right font-medium">{formatTaka(order.totalAmount)}</dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <StatusBadge status={order.paymentStatus ?? "unpaid"} />
                <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
              </div>
              <Link
                href={detailsHref(order._id)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
