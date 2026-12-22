import { apiFetch } from "@/lib/apiFetch";
import type { Batch } from "./batches";
import type { Order } from "./orders";
import type { PaymentRecord } from "./payments";
import type { ApiEnvelope } from "./types";
import type { UserProfile } from "./users";

// Numbers for the admin overview page.
export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  chart: { ordersPerMonth: Array<{ month: string; orders: number }> };
};

export type AdminPaymentsResult = {
  payments: PaymentRecord[];
  total: number;
  page: number;
  totalPages: number;
  totalValidRevenue: number;
};

export type AdminUsersResult = {
  users: UserProfile[];
  total: number;
  page: number;
  totalPages: number;
};

export type AdminBatchesResult = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

// GET /api/admin/users - users (optional role filter + paging).
export const getAdminUsers = async (
  token: string,
  role?: string,
  page?: number,
  limit?: number
): Promise<AdminUsersResult> => {
  const response = await apiFetch<ApiEnvelope<AdminUsersResult>>("/admin/users", {
    token,
    params: { role, page, limit },
  });
  return response.data;
};

// PATCH /api/admin/users/:id/verify - verify or unverify an operator.
export const verifyOperatorUser = async (
  token: string,
  id: string,
  isVerified: boolean
): Promise<UserProfile> => {
  const response = await apiFetch<ApiEnvelope<UserProfile>>(`/admin/users/${id}/verify`, {
    method: "PATCH",
    token,
    body: { isVerified },
  });
  return response.data;
};

// GET /api/admin/batches - every batch, paged (read-only).
export const getAdminBatches = async (
  token: string,
  status?: string,
  page?: number,
  limit?: number
): Promise<AdminBatchesResult> => {
  const response = await apiFetch<ApiEnvelope<AdminBatchesResult>>("/admin/batches", {
    token,
    params: { status, page, limit },
  });
  return response.data;
};

// GET /api/admin/payments - payment records, paged, + platform valid revenue.
export const getAdminPayments = async (
  token: string,
  status?: string,
  page?: number,
  limit?: number
): Promise<AdminPaymentsResult> => {
  const response = await apiFetch<ApiEnvelope<AdminPaymentsResult>>("/admin/payments", {
    token,
    params: { status, page, limit },
  });
  return response.data;
};

// GET /api/admin/stats - platform aggregates + chart data.
export const getAdminStats = async (token: string): Promise<AdminStats> => {
  const response = await apiFetch<ApiEnvelope<AdminStats>>("/admin/stats", { token });
  return response.data;
};

// One page of every order on the platform (admin only).
export type AdminOrdersResult = {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
};

export type AdminOrderQuery = {
  search?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

// GET /api/admin/orders - search by order id / buyer name, filter, paginate.
export const getAdminOrders = async (
  token: string,
  params?: AdminOrderQuery
): Promise<AdminOrdersResult> => {
  const response = await apiFetch<ApiEnvelope<AdminOrdersResult>>("/admin/orders", {
    token,
    params,
  });
  return response.data;
};

// GET /api/admin/orders/:id - full details of one order.
export const getAdminOrderById = async (token: string, id: string): Promise<Order> => {
  const response = await apiFetch<ApiEnvelope<Order>>(`/admin/orders/${id}`, { token });
  return response.data;
};
