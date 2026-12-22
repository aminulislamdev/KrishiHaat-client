import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// One harvest batch as the API returns it.
export type Batch = {
  _id: string;
  cropId?: string;
  cropName?: string;
  category?: string;
  title?: string;
  description?: string;
  image?: string;
  district?: string;
  harvestDate?: string;
  totalKg?: number;
  availableKg?: number;
  pricePerKg?: number;
  minOrderKg?: number;
  deliveryCharge?: number;
  status?: string;
  operatorName?: string;
  // Only returned by operator/admin endpoints - the public API omits it.
  operatorEmail?: string;
  farmName?: string;
  createdAt?: string;

  // Inventory numbers computed by the operator API:
  // reserved = kg no longer available (pending reservations + paid sales),
  // confirmed = the paid part of it.
  reservedKg?: number;
  confirmedKg?: number;
};

// What GET /api/batches returns inside data.
export type BatchesResult = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

export type BatchQuery = {
  search?: string;
  category?: string;
  district?: string;
  sort?: string;
  page?: number;
  limit?: number;
};

export type BatchInput = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

// One buyer order as it appears inside a batch's order list.
export type BatchOrder = {
  _id: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  deliveryDistrict?: string;
  deliveryAddress?: string;
  quantityKg?: number;
  pricePerKg?: number;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  inventoryStatus?: string;
  createdAt?: string;
};

export type BatchOrdersResult = {
  batch: Batch;
  orders: BatchOrder[];
  total: number;
  page: number;
  totalPages: number;
  summary: {
    totalOrders: number;
    totalKgSold: number;
    kgLeft: number;
    revenue: number;
    totalKg?: number;
    availableKg?: number;
    reservedKg?: number;
    confirmedKg?: number;
  };
};

// GET /api/batches - public list of open batches (search/filter/sort/page).
export const getBatches = async (params: BatchQuery = {}): Promise<BatchesResult> => {
  const response = await apiFetch<ApiEnvelope<BatchesResult>>("/batches", { params });
  return response.data;
};

// GET /api/batches/:id - public details of one batch.
export const getBatchById = async (id: string): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>(`/batches/${id}`);
  return response.data;
};

// POST /api/batches - verified operator creates a batch.
export const createBatch = async (token: string, body: BatchInput): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>("/batches", { method: "POST", token, body });
  return response.data;
};

// PATCH /api/batches/:id - owner edits an open batch.
export const updateBatch = async (
  token: string,
  id: string,
  body: Partial<BatchInput>
): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>(`/batches/${id}`, {
    method: "PATCH",
    token,
    body,
  });
  return response.data;
};

// PATCH /api/batches/:id/status - dispatch, deliver or cancel.
export const updateBatchStatus = async (
  token: string,
  id: string,
  status: "dispatched" | "delivered" | "cancelled"
): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>(`/batches/${id}/status`, {
    method: "PATCH",
    token,
    body: { status },
  });
  return response.data;
};

// DELETE /api/batches/:id - owner deletes a batch without committed orders.
export const deleteBatch = async (token: string, id: string): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>(`/batches/${id}`, { method: "DELETE", token });
  return response.data;
};

// GET /api/batches/:id/orders - buyer list + summary of one own batch (paged).
export const getBatchOrders = async (
  token: string,
  id: string,
  page?: number,
  limit?: number
): Promise<BatchOrdersResult> => {
  const response = await apiFetch<ApiEnvelope<BatchOrdersResult>>(`/batches/${id}/orders`, {
    token,
    params: { page, limit },
  });
  return response.data;
};
