import type { ReactNode } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Order } from "@/lib/api/orders";

const formatTaka = (value?: number) => `৳${(value ?? 0).toLocaleString("en-BD")}`;

// One label / value line of the receipt.
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  );
}

// The stored order, shown on the cancel/fail pages.
// Everything comes from GET /api/orders/:id - the page never guesses.
export function OrderSummary({ order }: { order: Order }) {
  return (
    <dl className="flex flex-col divide-y divide-dashed divide-border rounded-lg border border-border bg-background/60">
      <Row label="Harvest">{order.batchTitle ?? "Harvest batch"}</Row>
      {order.cropName && <Row label="Crop">{order.cropName}</Row>}
      <Row label="Quantity">{order.quantityKg ?? 0} kg</Row>
      <Row label="Total">{formatTaka(order.totalAmount)}</Row>
      <Row label="Transaction">{order.tranId ?? "-"}</Row>
      <Row label="Order">
        <StatusBadge status={order.status ?? "pending"} />
      </Row>
      <Row label="Payment">
        <StatusBadge status={order.paymentStatus ?? "unpaid"} />
      </Row>
    </dl>
  );
}
