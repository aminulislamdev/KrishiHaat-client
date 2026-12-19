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
import { createCrop, updateCrop, type Crop } from "@/lib/api/crops";
import { getToken } from "@/lib/auth-client";
import { CROP_CATEGORIES } from "@/lib/constants";
import { ImageUploadField } from "./ImageUploadField";

type CropValues = {
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
};

type CropFormDialogProps = {
  open: boolean;
  // null means "create", a crop means "edit".
  crop: Crop | null;
  onClose: () => void;
  onSaved: () => void;
};

// One dialog for adding and editing a crop.
export function CropFormDialog({ open, crop, onClose, onSaved }: CropFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CropValues>();

  const imageUrl = watch("image") ?? "";

  // Fill the form each time the dialog opens.
  useEffect(() => {
    if (!open) return;

    reset({
      name: crop?.name ?? "",
      category: crop?.category ?? "",
      image: crop?.image ?? "",
      season: crop?.season ?? "",
      description: crop?.description ?? "",
    });
  }, [open, crop, reset]);

  const onSubmit = async (values: CropValues) => {
    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const body = {
        name: values.name.trim(),
        category: values.category,
        image: values.image,
        season: values.season.trim(),
        description: values.description.trim(),
      };

      if (crop) {
        await updateCrop(token, crop._id, body);
        toast.success("Crop updated");
      } else {
        await createCrop(token, body);
        toast.success("Crop created");
      }

      onSaved();
    } catch (error) {
      // e.g. 409 "A crop with this name already exists"
      toast.error(error instanceof Error ? error.message : "Could not save the crop");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{crop ? "Edit crop" : "Add crop"}</DialogTitle>
          <DialogDescription>
            Crops are master data. Operators can only create batches from active crops.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="crop-name" className="text-sm font-medium">
              Crop name
            </label>
            <Input
              id="crop-name"
              placeholder="e.g. Himsagar Mango"
              aria-invalid={Boolean(errors.name)}
              {...register("name", { required: "A crop name is required" })}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="crop-category" className="text-sm font-medium">
                Category
              </label>
              <Select
                id="crop-category"
                aria-invalid={Boolean(errors.category)}
                {...register("category", { required: "Choose a category" })}
              >
                <option value="">Choose a category</option>
                {CROP_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="crop-season" className="text-sm font-medium">
                Season
              </label>
              <Input
                id="crop-season"
                placeholder="e.g. May to July"
                aria-invalid={Boolean(errors.season)}
                {...register("season", { required: "A season is required" })}
              />
              {errors.season && <p className="text-xs text-destructive">{errors.season.message}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Crop image</p>
            <ImageUploadField value={imageUrl} onChange={(url) => setValue("image", url)} />
            <Input
              value={imageUrl}
              onChange={(event) => setValue("image", event.target.value)}
              placeholder="Or paste an image URL (https://...)"
              aria-label="Crop image URL"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="crop-description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="crop-description"
              rows={3}
              placeholder="A short note about this crop..."
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              {...register("description")}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              {isSubmitting ? "Saving..." : crop ? "Save changes" : "Add crop"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
