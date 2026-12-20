"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { buttonVariants } from "@/components/ui/button";
import { createBatch } from "@/lib/api/batches";
import type { Crop } from "@/lib/api/crops";
import { getToken } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { AiDescriptionWriter } from "./AiDescriptionWriter";
import { ImageUploadField } from "./ImageUploadField";

// Numbers arrive as text from the inputs, so we validate them as text.
type BatchValues = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

// A shared rule for every kg / money field.
const positiveNumber = (value: string) =>
  (Number.isFinite(Number(value)) && Number(value) > 0) || "Enter a positive number";

// The harvest date must be tomorrow or later.
const futureDate = (value: string) =>
  new Date(value).getTime() > Date.now() || "Pick a future date";

// The batch creation form: every field the API needs,
// validated here first and again on the server.
// When the operator is not verified the fields stay visible but disabled.
export function BatchForm({ crops, isVerified }: { crops: Crop[]; isVerified: boolean }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BatchValues>({ defaultValues: { image: "" } });

  const imageUrl = watch("image") ?? "";
  const cropId = watch("cropId") ?? "";
  const district = watch("district") ?? "";
  // The AI endpoint takes the crop's name, so look it up from the selection.
  const cropName = crops.find((crop) => crop._id === cropId)?.name ?? "";

  const onSubmit = async (values: BatchValues) => {
    // The button is disabled too, but this guard keeps the rule in one place.
    if (!isVerified) {
      toast.error("Your operator account is not verified yet");
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsSubmitting(true);
    try {
      // The server re-checks everything and copies the operator fields
      // from our token - we never send them ourselves.
      await createBatch(token, {
        cropId: values.cropId,
        title: values.title.trim(),
        description: values.description.trim(),
        image: values.image,
        district: values.district,
        harvestDate: new Date(values.harvestDate).toISOString(),
        totalKg: Number(values.totalKg),
        pricePerKg: Number(values.pricePerKg),
        minOrderKg: Number(values.minOrderKg),
        deliveryCharge: Number(values.deliveryCharge),
      });

      toast.success("Harvest batch created");
      reset();
      // The overview shows the new batch (My Batches comes later).
      router.replace("/dashboard/operator");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the batch");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      {/* A disabled fieldset disables every control inside it:
          inputs, selects, the upload field and the submit button. */}
      <fieldset
        disabled={!isVerified}
        className={cn(
          "m-0 flex min-w-0 flex-col gap-6 border-0 p-0",
          !isVerified && "opacity-60"
        )}
      >
        <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5">
        {/* Crop + title */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="cropId" className="text-sm font-medium">
              Crop selection
            </label>
            <Select
              id="cropId"
              aria-invalid={Boolean(errors.cropId)}
              {...register("cropId", { required: "Choose a crop" })}
            >
              <option value="">Choose a crop</option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </Select>
            {errors.cropId && <p className="text-xs text-destructive">{errors.cropId.message}</p>}
            {crops.length === 0 && (
              <p className="text-xs text-warning">
                No crops are available yet. An admin must add crops before you can publish a
                batch.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="title" className="text-sm font-medium">
              Batch title
            </label>
            <Input
              id="title"
              placeholder="e.g. Rajshahi Himsagar Mango"
              aria-invalid={Boolean(errors.title)}
              {...register("title", { required: "A title is required" })}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium">
            Harvest description
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Describe harvest quality, cultivation practices, and packaging..."
            aria-invalid={Boolean(errors.description)}
            className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            {...register("description", { required: "A description is required" })}
          />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        {/* AI helper: drafts the description from the crop, district and keywords. */}
        <AiDescriptionWriter
          cropName={cropName}
          district={district}
          onGenerated={(text) =>
            setValue("description", text, { shouldValidate: true, shouldDirty: true })
          }
        />

        {/* Image upload (or a URL when the upload service is unavailable) */}
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Harvest photo</p>
          <ImageUploadField value={imageUrl} onChange={(url) => setValue("image", url)} />
          <Input
            value={imageUrl}
            onChange={(event) => setValue("image", event.target.value)}
            placeholder="Or paste an image URL (https://...)"
            aria-label="Harvest photo URL"
          />
        </div>

        {/* Numbers */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="totalKg" className="text-sm font-medium">
              Total quantity (kg)
            </label>
            <Input
              id="totalKg"
              type="number"
              min={1}
              placeholder="500"
              aria-invalid={Boolean(errors.totalKg)}
              {...register("totalKg", { required: "Required", validate: positiveNumber })}
            />
            {errors.totalKg && <p className="text-xs text-destructive">{errors.totalKg.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="pricePerKg" className="text-sm font-medium">
              Price per kg (৳)
            </label>
            <Input
              id="pricePerKg"
              type="number"
              min={1}
              placeholder="180"
              aria-invalid={Boolean(errors.pricePerKg)}
              {...register("pricePerKg", { required: "Required", validate: positiveNumber })}
            />
            {errors.pricePerKg && (
              <p className="text-xs text-destructive">{errors.pricePerKg.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="minOrderKg" className="text-sm font-medium">
              Minimum order (kg)
            </label>
            <Input
              id="minOrderKg"
              type="number"
              min={1}
              placeholder="5"
              aria-invalid={Boolean(errors.minOrderKg)}
              {...register("minOrderKg", { required: "Required", validate: positiveNumber })}
            />
            {errors.minOrderKg && (
              <p className="text-xs text-destructive">{errors.minOrderKg.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="deliveryCharge" className="text-sm font-medium">
              Delivery charge (৳)
            </label>
            <Input
              id="deliveryCharge"
              type="number"
              min={1}
              placeholder="120"
              aria-invalid={Boolean(errors.deliveryCharge)}
              {...register("deliveryCharge", { required: "Required", validate: positiveNumber })}
            />
            {errors.deliveryCharge && (
              <p className="text-xs text-destructive">{errors.deliveryCharge.message}</p>
            )}
          </div>
        </div>

        {/* District + date */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="district" className="text-sm font-medium">
              District
            </label>
            <Select
              id="district"
              aria-invalid={Boolean(errors.district)}
              {...register("district", { required: "Choose a district" })}
            >
              <option value="">Choose a district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </Select>
            {errors.district && (
              <p className="text-xs text-destructive">{errors.district.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="harvestDate" className="text-sm font-medium">
              Scheduled harvest date
            </label>
            <Input
              id="harvestDate"
              type="date"
              aria-invalid={Boolean(errors.harvestDate)}
              {...register("harvestDate", { required: "Pick a date", validate: futureDate })}
            />
            {errors.harvestDate && (
              <p className="text-xs text-destructive">{errors.harvestDate.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/dashboard/operator" className={cn(buttonVariants({ variant: "outline" }))}>
          Cancel
        </Link>
        <Button type="submit" disabled={isSubmitting || !isVerified} className="gap-2">
          {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
          {isSubmitting ? "Publishing..." : "Publish Harvest Batch"}
        </Button>
      </div>
      </fieldset>
    </form>
  );
}
