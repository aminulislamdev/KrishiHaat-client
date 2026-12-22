import { format } from "date-fns";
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

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

// The customers of one batch: a real table on desktop, cards on mobile.
// Every value is stored on the order - the inventory column says whether the
// order's kg are still reserved, confirmed, or already released.
export function BatchBuyerList({ orders }: { orders: BatchOrder[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Price/kg</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Order status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Inventory</TableHead>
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
                  <p className="max-w-40 truncate text-xs text-muted-foreground">
                    {order.buyerEmail ?? "-"}
                  </p>
                </TableCell>
                <TableCell>
                  <p>{order.deliveryDistrict ?? "-"}</p>
                  <p className="max-w-40 truncate text-xs text-muted-foreground">
                    {order.deliveryAddress ?? "-"}
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap">{order.quantityKg ?? 0} kg</TableCell>
                <TableCell className="whitespace-nowrap">
                  BDT {(order.pricePerKg ?? 0).toLocaleString()}
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatAmount(order.totalAmount)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatDate(order.createdAt)}</TableCell>
                <TableCell>
                  <StatusBadge status={order.status ?? "pending"} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.paymentStatus ?? "unpaid"} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.inventoryStatus ?? "none"} />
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

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <span>{order.quantityKg ?? 0} kg</span>
              <span className="text-right font-medium">{formatAmount(order.totalAmount)}</span>
              <span className="text-xs text-muted-foreground">
                BDT {(order.pricePerKg ?? 0).toLocaleString()} /kg
              </span>
              <span className="text-right text-xs text-muted-foreground">
                {formatDate(order.createdAt)}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              <StatusBadge status={order.paymentStatus ?? "unpaid"} />
              <StatusBadge status={order.inventoryStatus ?? "none"} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
