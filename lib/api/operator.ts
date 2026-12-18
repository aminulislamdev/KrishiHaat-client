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

// GET /api/operator/batches - the operator's own batches.
export const getOperatorBatches = async (token: string, status?: string): Promise<Batch[]> => {
  const response = await apiFetch<ApiEnvelope<Batch[]>>("/operator/batches", {
    token,
    params: { status },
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
