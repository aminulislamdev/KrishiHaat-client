import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// POST /api/uploads/image - the API stores the file on ImgBB and returns
// the public URL, so the ImgBB key never reaches the browser.
export const uploadImage = async (token: string, image: string): Promise<string> => {
  const response = await apiFetch<ApiEnvelope<{ url: string }>>("/uploads/image", {
    method: "POST",
    token,
    body: { image },
  });

  return response.data.url;
};
