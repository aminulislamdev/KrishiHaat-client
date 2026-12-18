import type { Order } from "@/lib/api/orders";
import { StatusBadge } from "@/components/shared/StatusBadge";

// The statuses we summarize, in the order a pre-order moves through them.
const SUMMARY_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
  "failed",
] as const;

// Counts the buyer's orders per status.
// Every number is computed from the real orders - nothing is hardcoded.
export function OrderStatusSummary({ orders }: { orders: Order[] }) {
  const rows = SUMMARY_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }));

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg">Order Status Summary</h2>

      <ul className="mt-4 flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.status} className="flex items-center justify-between gap-3">
            <StatusBadge status={row.status} />
            <span className="font-heading text-lg">{row.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
