import type { BatchOrder } from "@/lib/api/batches";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Short readable order reference, e.g. #A1B2C3 (the full id is in the tooltip).
const shortId = (id: string) => "#" + id.slice(-6).toUpperCase();

const formatAmount = (value?: number) => "BDT " + (value ?? 0).toLocaleString();

// The buyers of one batch: a real table on desktop, cards on mobile.
export function BatchBuyerList({ orders }: { orders: BatchOrder[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Order status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="font-mono text-xs" title={order._id}>
                  {shortId(order._id)}
                </TableCell>
                <TableCell>
                  <p className="font-medium">{order.buyerName ?? "-"}</p>
                  <p className="text-xs text-muted-foreground">{order.buyerPhone ?? "-"}</p>
                </TableCell>
                <TableCell>
                  <p>{order.deliveryDistrict ?? "-"}</p>
                  <p className="max-w-40 truncate text-xs text-muted-foreground">
                    {order.deliveryAddress ?? "-"}
                  </p>
                </TableCell>
                <TableCell>{order.quantityKg ?? 0} kg</TableCell>
                <TableCell>{formatAmount(order.totalAmount)}</TableCell>
                <TableCell>
                  <StatusBadge status={order.paymentStatus ?? "unpaid"} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status ?? "pending"} />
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
                <p className="truncate font-medium">{order.buyerName ?? "-"}</p>
                <p className="text-xs text-muted-foreground">
                  {shortId(order._id)}, {order.buyerPhone ?? "-"}
                </p>
              </div>
              <StatusBadge status={order.status ?? "pending"} />
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {order.deliveryDistrict ?? "-"}, {order.deliveryAddress ?? "-"}
            </p>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span>{order.quantityKg ?? 0} kg</span>
              <span className="font-medium">{formatAmount(order.totalAmount)}</span>
            </div>

            <div className="mt-2">
              <StatusBadge status={order.paymentStatus ?? "unpaid"} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
