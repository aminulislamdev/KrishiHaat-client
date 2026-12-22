"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useMyOrder } from "@/hooks/use-my-order";
import { OrderSummary } from "./OrderSummary";
import { PaymentCard, PaymentSkeleton } from "./PaymentCard";
import { PaymentGate } from "./PaymentGate";

// Shown when a payment attempt did not go through.
// Stripe Checkout has no fail URL, so this page is opened from the app
// (a failed order row) with ?order_id=... - it reads the real order state.
export function PaymentFailCard() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";

  const redirectTo = orderId
    ? `/payment/fail?order_id=${encodeURIComponent(orderId)}`
    : "/payment/fail";

  return (
    <PaymentGate redirectTo={redirectTo}>
      <FailReceipt orderId={orderId} />
    </PaymentGate>
  );
}

function FailReceipt({ orderId }: { orderId: string }) {
  const { order, isLoading, error, retry } = useMyOrder(orderId);

  if (!orderId) {
    return (
      <PaymentCard
        tone="neutral"
        statusLabel="No order reference"
        icon={<X className="size-7" />}
        title="Nothing to show here."
        description="This page needs the order id of a failed payment attempt."
        actions={
          <>
            <Link href="/dashboard/user/orders" className={buttonVariants()}>
              My Orders
            </Link>
            <Link href="/batches" className={buttonVariants({ variant: "outline" })}>
              Browse Harvests
            </Link>
          </>
        }
      />
    );
  }

  if (isLoading) return <PaymentSkeleton />;

  if (error || !order) {
    return (
      <PaymentCard
        tone="neutral"
        statusLabel="Order unavailable"
        icon={<X className="size-7" />}
        title="We could not load this order."
        description={error ?? "The order does not exist or belongs to another account."}
        actions={
          <>
            <button type="button" onClick={retry} className={buttonVariants()}>
              Try again
            </button>
            <Link href="/dashboard/user/orders" className={buttonVariants({ variant: "outline" })}>
              My Orders
            </Link>
          </>
        }
      />
    );
  }

  // Only the stored order can say what really happened - never the URL.
  const isPaid = order.paymentStatus === "paid";
  const isRefund = order.paymentStatus === "refund_pending";
  const isFailed = order.status === "failed";

  const view = isPaid
    ? {
        tone: "success" as const,
        statusLabel: "Payment completed",
        title: "This order is already paid.",
        description: "Stripe confirmed the payment, so this attempt is not a failure.",
      }
    : isRefund
      ? {
          tone: "warning" as const,
          statusLabel: "Refund pending",
          title: "This order is waiting for a refund.",
          description:
            "The payment went through but the harvest was sold out, so the order was cancelled and the money is marked for a refund.",
        }
      : isFailed
        ? {
            tone: "danger" as const,
            statusLabel: "Payment failed",
            title: "The payment did not go through.",
            description:
              "Nothing was collected for this attempt. You can go back to the harvest and try again.",
          }
        : {
            tone: "neutral" as const,
            statusLabel: "Payment not confirmed",
            title: "We have not received a payment confirmation yet.",
            description:
              "If you just paid, the confirmation can lag behind the redirect - reload in a moment or check My Orders.",
          };

  return (
    <PaymentCard
      {...view}
      icon={isPaid ? <Check className="size-7" /> : <X className="size-7" />}
      actions={
        <>
          <Link href="/dashboard/user/orders" className={buttonVariants()}>
            My Orders
          </Link>
          {order.batchId && (
            <Link href={`/batches/${order.batchId}`} className={buttonVariants({ variant: "outline" })}>
              Back to batch
            </Link>
          )}
          <Link href="/batches" className={buttonVariants({ variant: "ghost" })}>
            Browse Harvests
          </Link>
        </>
      }
    >
      <OrderSummary order={order} />
    </PaymentCard>
  );
}
