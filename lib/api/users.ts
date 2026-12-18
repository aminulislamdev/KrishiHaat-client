import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// The profile fields the API returns for a user.
export type UserProfile = {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
};

// Fields a user may change themselves (email and role are read-only).
export type ProfileInput = {
  name?: string;
  image?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
};

// Numbers for the buyer dashboard cards.
export type BuyerStats = {
  totalOrders: number;
  activeOrders: number;
  totalKg: number;
  totalSpent: number;
};

// GET /api/users/me - current profile.
export const getMe = async (token: string): Promise<UserProfile> => {
  const response = await apiFetch<ApiEnvelope<UserProfile>>("/users/me", { token });
  return response.data;
};

// PATCH /api/users/me - update own profile.
export const updateMe = async (token: string, body: ProfileInput): Promise<UserProfile> => {
  const response = await apiFetch<ApiEnvelope<UserProfile>>("/users/me", {
    method: "PATCH",
    token,
    body,
  });
  return response.data;
};

// GET /api/user/stats - buyer dashboard aggregates.
export const getMyStats = async (token: string): Promise<BuyerStats> => {
  const response = await apiFetch<ApiEnvelope<BuyerStats>>("/user/stats", { token });
  return response.data;
};
