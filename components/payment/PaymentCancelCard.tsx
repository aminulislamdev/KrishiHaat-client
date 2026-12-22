"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useMyOrder } from "@/hooks/use-my-order";
import { OrderSummary } from "./OrderSummary";
import { PaymentCard, PaymentSkeleton } from "./PaymentCard";
import { PaymentGate } from "./PaymentGate";

// Shown when the buyer leaves Stripe Checkout without paying.
// The API's cancel_url carries ?order_id=..., so this page can show the
// real stored state instead of a generic message.
export function PaymentCancelCard() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";

  // Keep the order id when a visitor is sent to login and back.
  const redirectTo = orderId
    ? `/payment/cancel?order_id=${encodeURIComponent(orderId)}`
    : "/payment/cancel";

  return (
    <PaymentGate redirectTo={redirectTo}>
      <CancelReceipt orderId={orderId} />
    </PaymentGate>
  );
}

function CancelReceipt({ orderId }: { orderId: string }) {
  const { order, isLoading, error, retry } = useMyOrder(orderId);

  // Opened directly without the payment link.
  if (!orderId) {
    return (
      <PaymentCard
        tone="neutral"
        statusLabel="No order reference"
        icon={<Ban className="size-7" />}
        title="Nothing to show here."
        description="This page opens after a cancelled checkout and needs the order id from the payment link."
        actions={
          <>
            <Link href="/batches" className={buttonVariants()}>
              Browse Harvests
            </Link>
            <Link href="/dashboard/user/orders" className={buttonVariants({ variant: "outline" })}>
              My Orders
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
        icon={<Ban className="size-7" />}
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

  // The stored order decides the message - the URL never proves success.
  const isPaid = order.paymentStatus === "paid";
  const isRefund = order.paymentStatus === "refund_pending";

  const view = isPaid
    ? {
        tone: "success" as const,
        statusLabel: "Payment completed",
        title: "This order is already paid.",
        description:
          "You reached the cancel page, but Stripe already confirmed this payment. Nothing was cancelled.",
      }
    : isRefund
      ? {
          tone: "warning" as const,
          statusLabel: "Refund pending",
          title: "This order is waiting for a refund.",
          description:
            "The payment went through but the harvest was sold out, so the order was cancelled and the money is marked for a refund.",
        }
      : {
          tone: "neutral" as const,
          statusLabel: "Payment not completed",
          title: "Checkout was cancelled.",
          description:
            "Nothing was charged for this checkout. Your pre-order is still saved as unpaid.",
        };

  return (
    <PaymentCard
      {...view}
      icon={isPaid ? <Check className="size-7" /> : <Ban className="size-7" />}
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
