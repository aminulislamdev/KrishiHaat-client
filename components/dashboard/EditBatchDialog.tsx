"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateBatch, type Batch } from "@/lib/api/batches";
import { getToken } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/constants";
import { ImageUploadField } from "./ImageUploadField";

type EditValues = {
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

const positiveNumber = (value: string) =>
  (Number.isFinite(Number(value)) && Number(value) > 0) || "Enter a positive number";

// Edit dialog for one open batch (PATCH /api/batches/:id).
export function EditBatchDialog({
  batch,
  onClose,
  onSaved,
}: {
  batch: Batch | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EditValues>();

  const imageUrl = watch("image") ?? "";

  // Kg the operator already sold - totalKg may never go below it.
  const soldKg = batch ? (batch.totalKg ?? 0) - (batch.availableKg ?? 0) : 0;

  // Fill the form every time a batch is opened.
  useEffect(() => {
    if (!batch) return;

    reset({
      title: batch.title ?? "",
      description: batch.description ?? "",
      image: batch.image ?? "",
      district: batch.district ?? "",
      harvestDate: batch.harvestDate ? new Date(batch.harvestDate).toISOString().slice(0, 10) : "",
      totalKg: String(batch.totalKg ?? ""),
      pricePerKg: String(batch.pricePerKg ?? ""),
      minOrderKg: String(batch.minOrderKg ?? ""),
      deliveryCharge: String(batch.deliveryCharge ?? ""),
    });
  }, [batch, reset]);

  const onSubmit = async (values: EditValues) => {
    if (!batch) return;

    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateBatch(token, batch._id, {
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

      toast.success("Batch updated");
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the batch");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(batch)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit batch</DialogTitle>
          <DialogDescription>
            Only open batches can be edited. You already sold {soldKg} kg, so the total quantity
            cannot go below that.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-title" className="text-sm font-medium">
              Batch title
            </label>
            <Input
              id="edit-title"
              aria-invalid={Boolean(errors.title)}
              {...register("title", { required: "A title is required" })}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="edit-description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="edit-description"
              rows={3}
              aria-invalid={Boolean(errors.description)}
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
              {...register("description", { required: "A description is required" })}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="edit-totalKg" className="text-sm font-medium">
                Total quantity (kg)
              </label>
              <Input
                id="edit-totalKg"
                type="number"
                min={1}
                aria-invalid={Boolean(errors.totalKg)}
                {...register("totalKg", {
                  required: "Required",
                  validate: (value) => {
                    const number = Number(value);
                    if (!Number.isFinite(number) || number <= 0) return "Enter a positive number";
                    if (number < soldKg) return `Cannot be less than the ${soldKg} kg already sold`;
                    return true;
                  },
                })}
              />
              {errors.totalKg && <p className="text-xs text-destructive">{errors.totalKg.message}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-pricePerKg" className="text-sm font-medium">
                Price per kg (৳)
              </label>
              <Input
                id="edit-pricePerKg"
                type="number"
                min={1}
                aria-invalid={Boolean(errors.pricePerKg)}
                {...register("pricePerKg", { required: "Required", validate: positiveNumber })}
              />
              {errors.pricePerKg && (
                <p className="text-xs text-destructive">{errors.pricePerKg.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-minOrderKg" className="text-sm font-medium">
                Minimum order (kg)
              </label>
              <Input
                id="edit-minOrderKg"
                type="number"
                min={1}
                aria-invalid={Boolean(errors.minOrderKg)}
                {...register("minOrderKg", { required: "Required", validate: positiveNumber })}
              />
              {errors.minOrderKg && (
                <p className="text-xs text-destructive">{errors.minOrderKg.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-deliveryCharge" className="text-sm font-medium">
                Delivery charge (৳)
              </label>
              <Input
                id="edit-deliveryCharge"
                type="number"
                min={1}
                aria-invalid={Boolean(errors.deliveryCharge)}
                {...register("deliveryCharge", { required: "Required", validate: positiveNumber })}
              />
              {errors.deliveryCharge && (
                <p className="text-xs text-destructive">{errors.deliveryCharge.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-district" className="text-sm font-medium">
                District
              </label>
              <Select
                id="edit-district"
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
              <label htmlFor="edit-harvestDate" className="text-sm font-medium">
                Harvest date
              </label>
              <Input
                id="edit-harvestDate"
                type="date"
                aria-invalid={Boolean(errors.harvestDate)}
                {...register("harvestDate", {
                  required: "Pick a date",
                  validate: (value) =>
                    new Date(value).getTime() > Date.now() || "Pick a future date",
                })}
              />
              {errors.harvestDate && (
                <p className="text-xs text-destructive">{errors.harvestDate.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
