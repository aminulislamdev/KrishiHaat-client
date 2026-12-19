import { format } from "date-fns";
import { Package, Receipt } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Batch } from "@/lib/api/batches";
import type { PaymentRecord } from "@/lib/api/payments";

// The latest real records from two admin endpoints, newest first.
export function PlatformActivity({
  batches,
  payments,
}: {
  batches: Batch[];
  payments: PaymentRecord[];
}) {
  const items = [
    ...batches.map((batch) => ({
      id: "batch-" + batch._id,
      icon: Package,
      title: "Batch listed: " + (batch.title ?? "-"),
      detail: (batch.farmName ?? "Farmer group") + ", " + (batch.district ?? "-"),
      date: batch.createdAt,
      status: batch.status,
    })),
    ...payments.map((payment) => ({
      id: "payment-" + payment._id,
      icon: Receipt,
      title: "Payment: BDT " + (payment.amount ?? 0).toLocaleString(),
      detail: (payment.buyerEmail ?? "-") + ", " + (payment.cropName ?? "-"),
      date: payment.createdAt,
      status: payment.status,
    })),
  ]
    .sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime())
    .slice(0, 6);

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg">Recent platform activity</h2>
      <p className="text-sm text-muted-foreground">The latest batches and payments.</p>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No activity yet. New batches and payments appear here.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                <item.icon className="size-4" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                {item.status && <StatusBadge status={item.status} />}
                <span className="text-xs text-muted-foreground">
                  {item.date ? format(new Date(item.date), "d MMM") : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
