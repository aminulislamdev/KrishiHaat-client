import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// A small field scene drawn with SVG shapes, so no photo is needed.
function FieldIllustration() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full"
      role="img"
      aria-label="A crop field under the sun"
    >
      <rect width="400" height="300" className="fill-secondary/60" />
      <circle cx="320" cy="70" r="40" className="fill-primary/40" />
      <path d="M0 190 Q 100 140 200 190 T 400 190 V 300 H 0 Z" className="fill-primary/35" />
      <path d="M0 230 Q 120 180 240 230 T 400 230 V 300 H 0 Z" className="fill-primary/60" />

      {/* crop stems */}
      <g className="stroke-primary" strokeWidth="4" strokeLinecap="round">
        <path d="M60 300 V 240" />
        <path d="M120 300 V 252" />
        <path d="M180 300 V 238" />
        <path d="M240 300 V 250" />
        <path d="M300 300 V 242" />
        <path d="M350 300 V 254" />
      </g>

      {/* leaves on each stem */}
      <g className="fill-primary">
        <ellipse cx="52" cy="238" rx="10" ry="6" />
        <ellipse cx="68" cy="238" rx="10" ry="6" />
        <ellipse cx="112" cy="250" rx="10" ry="6" />
        <ellipse cx="128" cy="250" rx="10" ry="6" />
        <ellipse cx="172" cy="236" rx="10" ry="6" />
        <ellipse cx="188" cy="236" rx="10" ry="6" />
        <ellipse cx="232" cy="248" rx="10" ry="6" />
        <ellipse cx="248" cy="248" rx="10" ry="6" />
        <ellipse cx="292" cy="240" rx="10" ry="6" />
        <ellipse cx="308" cy="240" rx="10" ry="6" />
      </g>
    </svg>
  );
}

// Intro section: what KrishiHaat is, why it exists, and a short promise panel.
export function AboutHero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <p className="text-sm font-medium text-primary">Our mission</p>

        <h1 className="mt-3 max-w-3xl font-heading text-4xl leading-tight sm:text-5xl">
          A shorter road from the field to your table.
        </h1>

        <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          In Bangladesh, mangoes, lychee, rice and honey often pass through three or four middlemen
          before a city buyer sees them. Farmers earn little, buyers pay a lot, and the produce is
          hard to trace. KrishiHaat removes those steps with pre-orders: the harvest is sold before
          it is picked.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-border">
            <FieldIllustration />
          </div>

          <div className="flex flex-col justify-center gap-4 rounded-3xl bg-secondary/50 p-6 sm:p-8">
            <Leaf className="size-8 text-primary" />
            <p className="font-heading text-2xl leading-snug">
              The farmer knows the demand. The buyer knows the source.
            </p>
            <p className="text-sm text-muted-foreground">
              Every batch carries the farm name and district, and every payment is verified before
              an order is confirmed.
            </p>
            <Link
              href="/batches"
              className={cn(buttonVariants({ variant: "outline" }), "w-fit gap-2")}
            >
              See open harvests <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
