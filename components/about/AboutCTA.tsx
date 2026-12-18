import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Closing call to action with the two main journeys.
export function AboutCTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-6 rounded-3xl bg-primary/15 px-6 py-12 text-center sm:px-12">
        <h2 className="max-w-2xl font-heading text-3xl sm:text-4xl">
          Ready for this season&apos;s harvest?
        </h2>
        <p className="max-w-xl text-sm text-muted-foreground">
          Reserve what you need as a buyer, or list your harvest as a farmer group.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/batches" className={cn(buttonVariants({ size: "lg" }))}>
            Browse Harvests
          </Link>
          <Link href="/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
            Sell Your Harvest
          </Link>
        </div>
      </div>
    </section>
  );
}
