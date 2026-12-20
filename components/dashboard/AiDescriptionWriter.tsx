"use client";

import { useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { generateBatchDescription } from "@/lib/api/ai";
import { getToken } from "@/lib/auth-client";

// A small helper above the Description field: the operator gives quality
// keywords and the AI writes a first draft that stays fully editable.
export function AiDescriptionWriter({
  cropName,
  district,
  onGenerated,
}: {
  cropName: string;
  district: string;
  onGenerated: (description: string) => void;
}) {
  const [quality, setQuality] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // The endpoint needs both values, so the button waits until the form has them.
  const canGenerate = Boolean(cropName && district);

  const handleGenerate = async () => {
    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsGenerating(true);
    try {
      const reply = await generateBatchDescription(token, {
        cropName,
        district,
        // Empty keywords are simply left out.
        quality: quality.trim() || undefined,
      });

      onGenerated(reply);
      toast.success("Description drafted - edit it as you like");
    } catch (error) {
      // The API sends a friendly message for 502 / quota failures.
      toast.error(error instanceof Error ? error.message : "The AI writer is unavailable right now");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed border-primary/40 bg-secondary/20 p-4">
      <div className="flex items-start gap-2">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium">AI Description Writer</p>
          <p className="text-xs text-muted-foreground">
            {canGenerate
              ? `Uses ${cropName} and ${district} from this form.`
              : "Choose a crop and district first, then let AI write a draft."}
          </p>
        </div>
      </div>

      <Input
        value={quality}
        onChange={(event) => setQuality(event.target.value)}
        placeholder="Quality keywords (e.g. sweet, tree-ripened, no pesticides)"
        aria-label="Quality keywords"
        disabled={isGenerating}
      />

      {/* type="button" keeps this from submitting the batch form. */}
      <Button
        type="button"
        variant="outline"
        onClick={handleGenerate}
        disabled={!canGenerate || isGenerating}
        className="w-full gap-2 sm:w-auto sm:self-start"
      >
        {isGenerating ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        {isGenerating ? "Writing..." : "Generate with AI"}
      </Button>
    </div>
  );
}
