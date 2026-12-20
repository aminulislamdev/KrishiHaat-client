import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentSkeleton } from "@/components/payment/PaymentCard";
import { PaymentSuccessCard } from "@/components/payment/PaymentSuccessCard";

export const metadata: Metadata = {
  title: "Payment result - KrishiHaat",
  description: "Check the result of your KrishiHaat harvest pre-order payment.",
};

// Stripe redirects here with ?session_id=... after checkout.
// Suspense is required because the card reads search params.
export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentSuccessCard />
      </Suspense>
    </section>
  );
}
