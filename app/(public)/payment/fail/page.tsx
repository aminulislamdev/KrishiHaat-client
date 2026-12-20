import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentFailCard } from "@/components/payment/PaymentFailCard";
import { PaymentSkeleton } from "@/components/payment/PaymentCard";

export const metadata: Metadata = {
  title: "Payment failed - KrishiHaat",
  description: "Your KrishiHaat payment did not go through and nothing was charged.",
};

// Reassurance page for a failed payment attempt.
export default function PaymentFailPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentFailCard />
      </Suspense>
    </section>
  );
}
