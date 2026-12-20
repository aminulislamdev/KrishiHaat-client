import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentCancelCard } from "@/components/payment/PaymentCancelCard";
import { PaymentSkeleton } from "@/components/payment/PaymentCard";

export const metadata: Metadata = {
  title: "Payment cancelled - KrishiHaat",
  description: "Your KrishiHaat checkout was cancelled and nothing was charged.",
};

// Shown when the buyer leaves Stripe Checkout without paying.
export default function PaymentCancelPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentCancelCard />
      </Suspense>
    </section>
  );
}
