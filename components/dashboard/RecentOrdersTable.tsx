import Link from "next/link";
import type { Order } from "@/lib/api/orders";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// The latest pre-orders in a compact table (real orders only).
export function RecentOrdersTable({ orders }: { orders: Order[] }) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 p-5">
        <h2 className="font-heading text-lg">Recent Pre-Orders</h2>
        <Link href="/dashboard/user/orders" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </div>

      {/* The table can be wider than a phone screen, so it scrolls. */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Harvest Batch</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="max-w-48 truncate font-medium">
                  {order.batchTitle ?? "-"}
                </TableCell>
                <TableCell>{order.quantityKg ?? 0} kg</TableCell>
                <TableCell>BDT {(order.totalAmount ?? 0).toLocaleString()}</TableCell>
                <TableCell>
                  <StatusBadge status={order.status ?? "pending"} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
