import Link from "next/link";
import { Check, ShoppingBasket, Tractor } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Two audiences, two cards. `note` is always a string so both
// cards share one shape (the buyer note is simply empty).
const AUDIENCES = [
  {
    icon: ShoppingBasket,
    title: "For buyers",
    tagline: "Reserve a share of a harvest before it sells out.",
    points: [
      "Trace every batch to a farm, an operator and a district.",
      "See exactly how many kg are left before you order.",
      "Pay online and follow your order from confirmed to delivered.",
    ],
    note: "",
    cta: { href: "/batches", label: "Browse Harvests", variant: "default" as const },
  },
  {
    icon: Tractor,
    title: "For farmers and operators",
    tagline: "Sell the harvest before you pick it.",
    points: [
      "Get paid before harvest day, not after the market.",
      "List a batch with price per kg, minimum order and delivery charge.",
      "See the buyer list for every batch you run.",
    ],
    note: "Operator accounts are checked by an admin before the first listing.",
    cta: { href: "/register", label: "Sell Your Harvest", variant: "outline" as const },
  },
];

// Responsive two-column section: stacked on mobile, side by side on lg.
export function AudienceSection() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl sm:text-4xl">One marketplace, two sides</h2>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {AUDIENCES.map((audience) => (
            <article
              key={audience.title}
              className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-background p-6 sm:p-8"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
                <audience.icon className="size-6" />
              </span>

              <h3 className="font-heading text-2xl">{audience.title}</h3>
              <p className="text-muted-foreground">{audience.tagline}</p>

              <ul className="flex flex-col gap-2">
                {audience.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {point}
                  </li>
                ))}
              </ul>

              {audience.note && (
                <p className="rounded-lg bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
                  {audience.note}
                </p>
              )}

              {/* mt-auto keeps both CTAs aligned at the bottom */}
              <Link
                href={audience.cta.href}
                className={cn(buttonVariants({ variant: audience.cta.variant }), "mt-auto w-fit")}
              >
                {audience.cta.label}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
