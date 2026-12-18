import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// One order as the API returns it.
export type Order = {
  _id: string;
  batchId?: string;
  batchTitle?: string;
  cropName?: string;
  image?: string;
  harvestDate?: string;
  operatorEmail?: string;
  farmName?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  deliveryAddress?: string;
  deliveryDistrict?: string;
  quantityKg?: number;
  pricePerKg?: number;
  deliveryCharge?: number;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  tranId?: string;
  createdAt?: string;
};

export type CreateOrderBody = {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
};

// What the server sends back after creating the order + Stripe session.
export type CheckoutData = {
  orderId: string;
  tranId: string;
  checkoutUrl?: string;
  sessionId?: string;
};

// POST /api/orders - place a pre-order and get the Stripe Checkout URL.
export const createOrder = async (token: string, body: CreateOrderBody): Promise<CheckoutData> => {
  const response = await apiFetch<ApiEnvelope<CheckoutData>>("/orders", {
    method: "POST",
    token,
    body,
  });
  return response.data;
};

// GET /api/orders/my - the buyer's own orders (optional status filter).
export const getMyOrders = async (token: string, status?: string): Promise<Order[]> => {
  const response = await apiFetch<ApiEnvelope<Order[]>>("/orders/my", {
    token,
    params: { status },
  });
  return response.data;
};

// GET /api/orders/:id - one own order.
export const getMyOrderById = async (token: string, id: string): Promise<Order> => {
  const response = await apiFetch<ApiEnvelope<Order>>(`/orders/${id}`, { token });
  return response.data;
};
