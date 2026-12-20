import { format } from "date-fns";
import type { Order } from "@/lib/api/orders";
import { StatusBadge } from "@/components/shared/StatusBadge";

const formatTaka = (value?: number) => `৳${(value ?? 0).toLocaleString("en-BD")}`;

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy, h:mm a");
};

// One label / value line inside a section.
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

// Full details of one order. Read-only by design:
// an admin can look at every order but never change one.
export function AdminOrderDetails({ order }: { order: Order }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:p-6">
      {/* Identity + statuses */}
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Order id</p>
          <p className="font-mono text-sm break-all">{order._id}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Created {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          <StatusBadge status={order.status ?? "pending"} />
          <StatusBadge status={order.paymentStatus ?? "unpaid"} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Buyer + delivery */}
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-lg">Buyer and delivery</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Buyer">{order.buyerName ?? "-"}</Field>
            <Field label="Email">{order.buyerEmail ?? "-"}</Field>
            <Field label="Phone">{order.buyerPhone ?? "-"}</Field>
            <Field label="Delivery district">{order.deliveryDistrict ?? "-"}</Field>
            <div className="sm:col-span-2">
              <Field label="Delivery address">{order.deliveryAddress ?? "-"}</Field>
            </div>
          </dl>
        </section>

        {/* Harvest + operator */}
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-lg">Harvest and operator</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Field label="Batch">{order.batchTitle ?? "-"}</Field>
            <Field label="Crop">{order.cropName ?? "-"}</Field>
            <Field label="Farm">{order.farmName ?? "-"}</Field>
            <Field label="Operator email">{order.operatorEmail ?? "-"}</Field>
            <Field label="Harvest date">{formatDate(order.harvestDate)}</Field>
            <Field label="Transaction id">{order.tranId ?? "-"}</Field>
          </dl>
        </section>
      </div>

      {/* Money */}
      <section className="flex flex-col gap-3 border-t border-border pt-4">
        <h2 className="font-heading text-lg">Amounts</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Quantity">{order.quantityKg ?? 0} kg</Field>
          <Field label="Price per kg">{formatTaka(order.pricePerKg)}</Field>
          <Field label="Delivery charge">{formatTaka(order.deliveryCharge)}</Field>
          <Field label="Total">{formatTaka(order.totalAmount)}</Field>
        </dl>
      </section>
    </div>
  );
}
