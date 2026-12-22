"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, PackageX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import type { Order } from "@/lib/api/orders";
import { verifyPayment } from "@/lib/api/payments";
import { ApiError } from "@/lib/apiFetch";
import { getToken, storeApiToken } from "@/lib/auth-client";
import { PaymentCard, PaymentSkeleton } from "./PaymentCard";
import { PaymentGate } from "./PaymentGate";

// ৳1,920 - the same BDT style the dashboards use.
const formatTaka = (value?: number) => `৳${(value ?? 0).toLocaleString("en-BD")}`;

// One line of the receipt.
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  );
}

// The success page: Stripe sends the buyer here with ?session_id=...
export function PaymentSuccessCard() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";

  // Keep the session id when a visitor is sent to login and back.
  const redirectTo = sessionId
    ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
    : "/payment/success";

  return (
    <PaymentGate redirectTo={redirectTo}>
      <SuccessReceipt sessionId={sessionId} />
    </PaymentGate>
  );
}

// Loads the order behind the session and shows what really happened.
function SuccessReceipt({ sessionId }: { sessionId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // After a hard refresh the JWT may be gone even though the
        // BetterAuth session is valid, so ask the token bridge for one.
        let token = getToken();
        if (!token) token = (await storeApiToken()) ? getToken() : null;
        if (!token) throw new Error("Please log in again to check this payment.");

        // The page never trusts the URL: the server asks Stripe.
        const data = await verifyPayment(token, sessionId);
        if (!cancelled) setOrder(data);
      } catch (err) {
        if (cancelled) return;
        // 404 means the session is unknown (or the order is not this buyer's),
        // not that the server broke - say so instead of showing Stripe internals.
        const reason =
          err instanceof ApiError && err.status === 404
            ? "This payment link is unknown or belongs to another account."
            : err instanceof Error
              ? err.message
              : "Could not check this payment";
        setError(reason);
        toast.error(reason);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [sessionId, reloadKey]);

  // No session id in the URL: this page was opened directly.
  if (!sessionId) {
    return (
      <EmptyState
        title="No checkout session found"
        description="Open this page from the Stripe payment link, or check your orders instead."
        action={
          <Link href="/dashboard/user/orders" className={buttonVariants()}>
            My Orders
          </Link>
        }
      />
    );
  }

  if (isLoading) return <PaymentSkeleton />;

  if (error || !order) {
    return (
      <EmptyState
        title="Could not check this payment"
        description={error ?? "The server returned no order for this session."}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
            <Link href="/dashboard/user/orders" className={buttonVariants({ variant: "ghost" })}>
              My Orders
            </Link>
          </div>
        }
      />
    );
  }

  // The order decides the message, not the URL: Stripe can say "paid"
  // while the kg was already gone (order cancelled, refund pending).
  const isRefundPending = order.paymentStatus === "refund_pending";
  const isUnpaid = order.paymentStatus !== "paid" && !isRefundPending;

  const view = isRefundPending
    ? {
        tone: "warning" as const,
        statusLabel: "Refund pending",
        icon: <PackageX className="size-7" />,
        title: "This batch sold out.",
        description:
          "Your payment went through, but another buyer took the last kilograms first. The order was cancelled and the payment is marked for a refund.",
      }
    : isUnpaid
      ? {
          tone: "neutral" as const,
          statusLabel: "Payment pending",
          icon: <Clock className="size-7" />,
          title: "We are still waiting for the payment.",
          description:
            "Stripe has not confirmed this checkout yet. If you just paid, reload this page in a moment.",
        }
      : {
          tone: "success" as const,
          statusLabel: "Payment confirmed",
          icon: <Check className="size-7" />,
          title: "Your harvest is reserved.",
          description:
            "The payment went through and your pre-order is confirmed. The farmer group will prepare your harvest for delivery.",
        };

  return (
    <PaymentCard
      {...view}
      actions={
        <>
          <Link href="/dashboard/user/orders" className={buttonVariants()}>
            My Orders
          </Link>
          <Link href="/batches" className={buttonVariants({ variant: "outline" })}>
            Browse Harvests
          </Link>
          {/* A refund case should lead back to the batch that sold out. */}
          {isRefundPending && order.batchId && (
            <Link
              href={`/batches/${order.batchId}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Back to batch
            </Link>
          )}
        </>
      }
    >
      <dl className="flex flex-col divide-y divide-dashed divide-border rounded-lg border border-border bg-background/60">
        <Row label="Harvest">{order.batchTitle ?? "Harvest batch"}</Row>
        {order.cropName && <Row label="Crop">{order.cropName}</Row>}
        <Row label="Quantity">{order.quantityKg ?? 0} kg</Row>
        <Row label="Total">{formatTaka(order.totalAmount)}</Row>
        <Row label="Transaction">{order.tranId ?? "-"}</Row>
        <Row label="Order">
          <StatusBadge status={order.status ?? "pending"} />
        </Row>
        <Row label="Payment">
          <StatusBadge status={order.paymentStatus ?? "unpaid"} />
        </Row>
      </dl>
    </PaymentCard>
  );
}
