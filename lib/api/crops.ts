import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// One crop document as the API returns it.
export type Crop = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive?: boolean;
  createdAt?: string;
};

export type CropInput = {
  name: string;
  category: string;
  image: string;
  season: string;
  description?: string;
};

// GET /api/crops - public list of active crops.
export const getCrops = async (): Promise<Crop[]> => {
  const response = await apiFetch<ApiEnvelope<Crop[]>>("/crops");
  return response.data;
};

// GET /api/admin/crops - every crop, active and inactive (admin).
export const getAdminCrops = async (token: string): Promise<Crop[]> => {
  const response = await apiFetch<ApiEnvelope<Crop[]>>("/admin/crops", { token });
  return response.data;
};

// POST /api/crops - create a crop (admin).
export const createCrop = async (token: string, body: CropInput): Promise<Crop> => {
  const response = await apiFetch<ApiEnvelope<Crop>>("/crops", { method: "POST", token, body });
  return response.data;
};

// PATCH /api/crops/:id - edit or activate/deactivate (admin).
export const updateCrop = async (
  token: string,
  id: string,
  body: Partial<CropInput> & { isActive?: boolean }
): Promise<Crop> => {
  const response = await apiFetch<ApiEnvelope<Crop>>(`/crops/${id}`, {
    method: "PATCH",
    token,
    body,
  });
  return response.data;
};

// DELETE /api/crops/:id - only when no batch uses it (admin).
export const deleteCrop = async (token: string, id: string): Promise<Crop> => {
  const response = await apiFetch<ApiEnvelope<Crop>>(`/crops/${id}`, { method: "DELETE", token });
  return response.data;
};
