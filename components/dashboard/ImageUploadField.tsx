"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { uploadImage } from "@/lib/api/uploads";
import { getToken } from "@/lib/auth-client";

type ImageUploadFieldProps = {
  value: string;
  onChange: (url: string) => void;
  // Optional overrides so the same box works for batches, crops and profiles.
  id?: string;
  label?: string;
  alt?: string;
};

// Read the chosen file as a data URL, the format our upload API expects.
const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });

// One image upload box: choose a file, upload it through our API, show a preview.
export function ImageUploadField({
  value,
  onChange,
  id = "harvest-photo",
  label = "Click to upload harvest photo",
  alt = "Harvest preview",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  // Kept inline as well as in a toast, so the reason stays on screen.
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("The image must be 5 MB or smaller");
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error("Please log in again to upload an image.");
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      // The browser sends the file to our API, and the API talks to ImgBB,
      // so the ImgBB key is never in the browser.
      const dataUrl = await fileToDataUrl(file);
      const url = await uploadImage(token, dataUrl);

      onChange(url);
      toast.success("Image uploaded");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not upload the image";
      setUploadError(message);
      toast.error(message);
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
        {/* unoptimized: the preview can come from any external host, so we
            skip the optimizer (it would need a remotePatterns entry). */}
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
    <div className="flex flex-col gap-1">
      <div className="rounded-xl border border-dashed border-border bg-background">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          onChange={handleFile}
          disabled={isUploading}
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

      {uploadError && (
        <p className="text-xs text-destructive" role="alert">
          {uploadError}
        </p>
      )}
    </div>
  );
}
