"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PaymentCard } from "./PaymentCard";
import { PaymentGate } from "./PaymentGate";

// Shown when the buyer leaves Stripe Checkout without paying.
// The server's cancel_url currently sends order_id, so the batch
// link only appears once the URL also carries batch_id.
export function PaymentCancelCard() {
  const searchParams = useSearchParams();
  const batchId = searchParams.get("batch_id") ?? "";

  const redirectTo = batchId ? `/payment/cancel?batch_id=${batchId}` : "/payment/cancel";

  return (
    <PaymentGate redirectTo={redirectTo}>
      <PaymentCard
        tone="neutral"
        statusLabel="Payment cancelled"
        icon={<Ban className="size-7" />}
        title="Payment cancelled."
        description="You left checkout before paying, so nothing was charged. Your harvest is still waiting if you want to try again."
        actions={
          <>
            <Link href={batchId ? `/batches/${batchId}` : "/batches"} className={buttonVariants()}>
              {batchId ? "Try again" : "Browse Harvests"}
            </Link>
            {batchId ? (
              <Link href="/batches" className={buttonVariants({ variant: "outline" })}>
                Browse Harvests
              </Link>
            ) : null}
          </>
        }
      />
    </PaymentGate>
  );
}
