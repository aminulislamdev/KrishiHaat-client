"use client";

import { format } from "date-fns";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/shared/EmptyState";

// Orders per month, straight from the admin stats aggregation.
export function AdminOrdersChart({ data }: { data: Array<{ month: string; orders: number }> }) {
  // The API sends "2026-12"; the chart shows a short "Dec".
  const chartData = data.map((point) => ({
    label: format(new Date(point.month + "-01"), "MMM"),
    orders: point.orders,
  }));

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg">Orders per month</h2>
      <p className="text-sm text-muted-foreground">
        Every pre-order placed, grouped by calendar month.
      </p>

      {chartData.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No orders yet"
            description="The chart fills in as buyers place pre-orders."
          />
        </div>
      ) : (
        <div className="mt-6 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
              <Tooltip />
              <Bar dataKey="orders" name="Orders" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
