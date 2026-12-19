"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

// The ImgBB key is a NEXT_PUBLIC_ value because the upload
// happens in the browser, not on our server.
const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

// Only the fields we use from the ImgBB response.
type ImgbbResponse = {
  success: boolean;
  data?: { url: string };
  error?: { message: string };
};

type ImageUploadFieldProps = {
  value: string;
  onChange: (url: string) => void;
  // Optional overrides so the same box works for batches, crops and profiles.
  id?: string;
  label?: string;
  alt?: string;
};

// One image upload box: choose a file, upload it, show a preview.
export function ImageUploadField({
  value,
  onChange,
  id = "harvest-photo",
  label = "Click to upload harvest photo",
  alt = "Harvest preview",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!IMGBB_KEY) {
      toast.error("Image upload is not configured");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The image must be 5 MB or smaller");
      return;
    }

    setIsUploading(true);
    try {
      // ImgBB accepts multipart form data with one "image" field.
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as ImgbbResponse;

      if (!response.ok || !data.success || !data.data) {
        throw new Error(data.error?.message ?? "Upload failed");
      }

      onChange(data.data.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload the image");
    } finally {
      setIsUploading(false);
      // Clear the input so the same file can be chosen again.
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  // Preview with a remove button once we have a URL.
  if (value) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-border">
        {/* Plain img: the preview URL can come from any external host. */}
        {/* unoptimized: the preview can come from any external host, so we
            skip the image optimizer (which would need a remotePatterns entry). */}
        <Image
          src={value}
          alt={alt}
          width={800}
          height={600}
          unoptimized
          className="aspect-4/3 w-full object-cover"
        />
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Remove image"
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-border bg-background">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="sr-only"
      />
      <label
        htmlFor={id}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground hover:bg-muted/50"
      >
        {isUploading ? (
          <LoaderCircle className="size-6 animate-spin text-primary" />
        ) : (
          <ImagePlus className="size-6" />
        )}
        {isUploading ? "Uploading..." : label}
        <span className="text-xs">JPG or PNG, 4:3 landscape recommended (max 5 MB)</span>
      </label>
    </div>
  );
}
