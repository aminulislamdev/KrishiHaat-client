import type { ComponentType } from "react";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: ComponentType<{ className?: string }>;
};

// One number on a dashboard overview, with an icon and a small hint.
// h-full keeps cards in a row the same height.
export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Icon className="size-4" />
        </span>
      </div>

      <p className="font-heading text-3xl">{value}</p>

      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
