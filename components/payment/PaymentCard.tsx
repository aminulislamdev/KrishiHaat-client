import type { ReactNode } from "react";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// The four moods a payment result can have.
export type PaymentTone = "success" | "warning" | "danger" | "neutral";

// One place for the colors, so every payment page looks the same.
const TONE_STYLES: Record<PaymentTone, { circle: string; pill: string }> = {
  success: {
    circle: "bg-success/15 text-success ring-success/15",
    pill: "border-success/30 bg-success/15 text-success",
  },
  warning: {
    circle: "bg-warning/15 text-warning ring-warning/15",
    pill: "border-warning/30 bg-warning/15 text-warning",
  },
  danger: {
    circle: "bg-destructive/10 text-destructive ring-destructive/10",
    pill: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  neutral: {
    circle: "bg-muted text-muted-foreground ring-muted",
    pill: "border-border bg-muted text-muted-foreground",
  },
};

type PaymentCardProps = {
  tone: PaymentTone;
  statusLabel: string;
  icon: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  actions: ReactNode;
};

// Shared frame for the three payment result pages: brand, stamp,
// headline, optional receipt and the actions pinned to the bottom.
export function PaymentCard({
  tone,
  statusLabel,
  icon,
  title,
  description,
  children,
  actions,
}: PaymentCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        KrishiHaat
      </Link>

      <section className="flex min-h-[420px] w-full flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            className={cn(
              "flex size-16 items-center justify-center rounded-full ring-8",
              styles.circle
            )}
          >
            {icon}
          </span>
          <span className={cn("rounded-full border px-3 py-1 text-xs font-medium", styles.pill)}>
            {statusLabel}
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl">{title}</h1>
          {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
        </div>

        {children}

        <div className="mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
          {actions}
        </div>
      </section>
    </div>
  );
}

// Loading placeholder shaped like the real card, so nothing jumps
// when the data arrives.
export function PaymentSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6">
      <Skeleton className="h-9 w-32 rounded-full" />
      <div className="flex min-h-[420px] w-full flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 sm:p-8">
        <Skeleton className="size-16 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="mt-4 h-40 w-full rounded-lg" />
        <Skeleton className="mt-auto h-10 w-full" />
      </div>
    </div>
  );
}
