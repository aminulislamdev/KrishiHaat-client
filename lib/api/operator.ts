import { apiFetch } from "@/lib/apiFetch";
import type { Batch } from "./batches";
import type { ApiEnvelope } from "./types";

// Numbers for the operator dashboard cards.
export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

// One page of the operator's own batches.
export type OperatorBatchesResult = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

// GET /api/operator/batches - the operator's own batches (status filter + paging).
export const getOperatorBatches = async (
  token: string,
  options: { status?: string; page?: number; limit?: number; search?: string; sort?: string } = {}
): Promise<OperatorBatchesResult> => {
  const { status, page, limit, search, sort } = options;
  const response = await apiFetch<ApiEnvelope<OperatorBatchesResult>>("/operator/batches", {
    token,
    params: { status, page, limit, search, sort },
  });
  return response.data;
};

// GET /api/operator/batches/:id - one own batch (edit form).
export const getOperatorBatch = async (token: string, id: string): Promise<Batch> => {
  const response = await apiFetch<ApiEnvelope<Batch>>(`/operator/batches/${id}`, { token });
  return response.data;
};

// GET /api/operator/stats - aggregation numbers for the dashboard.
export const getOperatorStats = async (token: string): Promise<OperatorStats> => {
  const response = await apiFetch<ApiEnvelope<OperatorStats>>("/operator/stats", { token });
  return response.data;
};
