import { apiFetch } from "@/lib/apiFetch";
import type { ApiEnvelope } from "./types";

// What the AI description endpoint accepts.
export type BatchDescriptionInput = {
  cropName: string;
  district: string;
  quality?: string;
};

// The endpoint wraps the generated text as { reply }.
type AiReply = { reply: string };

// POST /api/ai/harvest-assistant - buyer chats about real harvests.
export const askHarvestAssistant = async (token: string, message: string): Promise<string> => {
  const response = await apiFetch<ApiEnvelope<AiReply>>("/ai/harvest-assistant", {
    method: "POST",
    token,
    body: { message },
  });

  return response.data.reply;
};

// POST /api/ai/batch-description - operator asks Gemini for a draft description.
export const generateBatchDescription = async (
  token: string,
  body: BatchDescriptionInput
): Promise<string> => {
  const response = await apiFetch<ApiEnvelope<AiReply>>("/ai/batch-description", {
    method: "POST",
    token,
    body,
  });

  return response.data.reply;
};
