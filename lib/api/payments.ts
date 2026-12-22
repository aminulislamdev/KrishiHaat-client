import { apiFetch } from "@/lib/apiFetch";
import type { Order } from "./orders";
import type { ApiEnvelope } from "./types";

// One payment attempt (VALID, FAILED or CANCELLED).
export type PaymentRecord = {
  _id: string;
  orderId?: string;
  batchId?: string;
  tranId?: string;
  paymentIntentId?: string;
  amount?: number;
  currency?: string;
  status?: string;
  cardType?: string;
  buyerEmail?: string;
  operatorEmail?: string;
  cropName?: string;
  createdAt?: string;
};

export type CheckoutSession = {
  checkoutUrl?: string;
  sessionId?: string;
};

// One page of the buyer's own payment history.
export type MyPaymentsResult = {
  payments: PaymentRecord[];
  total: number;
  page: number;
  totalPages: number;
};

// GET /api/payments/my - the buyer's own payment history (status filter + paging).
export const getMyPayments = async (
  token: string,
  status?: string,
  page?: number,
  limit?: number
): Promise<MyPaymentsResult> => {
  const response = await apiFetch<ApiEnvelope<MyPaymentsResult>>("/payments/my", {
    token,
    params: { status, page, limit },
  });
  return response.data;
};

// POST /api/payments/checkout - create a Stripe Checkout for one own order.
export const createCheckout = async (token: string, orderId: string): Promise<CheckoutSession> => {
  const response = await apiFetch<ApiEnvelope<CheckoutSession>>("/payments/checkout", {
    method: "POST",
    token,
    body: { orderId },
  });
  return response.data;
};

// GET /api/payments/verify/:sessionId - the success page confirms with Stripe.
export const verifyPayment = async (token: string, sessionId: string): Promise<Order> => {
  const response = await apiFetch<ApiEnvelope<Order>>(`/payments/verify/${sessionId}`, { token });
  return response.data;
};
