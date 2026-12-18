"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// One shared entrance animation: fade up with a small delay per element.
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay },
  }),
};

// The first thing a visitor sees: what KrishiHaat is and the two main actions.
export function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:px-8">
        <div>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
          >
            <Sprout className="size-3.5 text-primary" />
            Direct from Bangladeshi farms
          </motion.p>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.1}
            className="font-heading text-4xl leading-tight sm:text-5xl lg:text-6xl"
          >
            Pre-order This Season&apos;s Harvest, Straight From the Farmer
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg"
          >
            Mangoes, lychee, aromatic rice and honey from verified farmer groups. Reserve your kg
            now, pay securely, and receive it fresh after harvest.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.3}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link href="/batches" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
              Browse Harvests <ArrowRight className="size-4" />
            </Link>
            <Link href="/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Sell Your Harvest
            </Link>
          </motion.div>
        </div>

        {/* Decorative panel in the brand colors - no data, no fake numbers. */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative hidden lg:block"
        >
          <div className="relative aspect-square max-h-105 w-full overflow-hidden rounded-3xl bg-primary/15">
            <div className="absolute -top-10 -right-10 size-48 rounded-full bg-secondary/70" />
            <div className="absolute -bottom-12 -left-8 size-40 rounded-full bg-primary/30" />

            <div className="absolute inset-6 flex flex-col justify-between rounded-2xl border border-border bg-card p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
                <Sprout className="size-6" />
              </span>

              <div>
                <p className="font-heading text-2xl leading-snug">Fresh harvest, fair price.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Reserved before the crop is picked, packed the same day, and sent straight to
                  your kitchen.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
