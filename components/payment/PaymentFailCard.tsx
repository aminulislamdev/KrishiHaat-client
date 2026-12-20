"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PaymentCard } from "./PaymentCard";
import { PaymentGate } from "./PaymentGate";

// Shown when a payment attempt failed. A batch id is optional,
// because Stripe only sends one if the checkout URL included it.
export function PaymentFailCard() {
  const searchParams = useSearchParams();
  const batchId = searchParams.get("batch_id") ?? "";

  const redirectTo = batchId ? `/payment/fail?batch_id=${batchId}` : "/payment/fail";

  return (
    <PaymentGate redirectTo={redirectTo}>
      <PaymentCard
        tone="danger"
        statusLabel="Payment declined"
        icon={<X className="size-7" />}
        title="We couldn't complete your payment."
        description="Nothing was charged to your account and no order was confirmed. You can try again from the harvest page."
        actions={
          <>
            {batchId ? (
              <Link href={`/batches/${batchId}`} className={buttonVariants()}>
                Back to batch
              </Link>
            ) : null}
            <Link
              href="/batches"
              className={buttonVariants({ variant: batchId ? "outline" : "default" })}
            >
              Browse Harvests
            </Link>
          </>
        }
      />
    </PaymentGate>
  );
}
