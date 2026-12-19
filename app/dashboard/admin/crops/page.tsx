"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { CropFormDialog } from "@/components/dashboard/CropFormDialog";
import { CropsTable } from "@/components/dashboard/CropsTable";
import { Button } from "@/components/shared/Button";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { deleteCrop, getAdminCrops, updateCrop, type Crop } from "@/lib/api/crops";
import { getToken } from "@/lib/auth-client";

// Admin crop management: list, add, edit, activate/deactivate, delete.
export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // One dialog for create (crop: null) and edit (crop: <doc>).
  const [formState, setFormState] = useState<{ open: boolean; crop: Crop | null }>({
    open: false,
    crop: null,
  });
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      queueMicrotask(() => {
        if (!isCancelled) {
          setError("Please log in again to manage crops.");
          setIsLoading(false);
        }
      });
      return;
    }

    // Admins see every crop, including inactive ones.
    getAdminCrops(token)
      .then((data) => {
        if (!isCancelled) setCrops(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load crops");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const handleToggleActive = async (crop: Crop) => {
    const token = getToken();
    if (!token) return;

    try {
      await updateCrop(token, crop._id, { isActive: !crop.isActive });
      toast.success(crop.isActive ? "Crop deactivated" : "Crop activated");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the crop");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const token = getToken();
    if (!token) return;

    setIsDeleting(true);
    try {
      await deleteCrop(token, deleteTarget._id);
      toast.success("Crop deleted");
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      // e.g. 409 "This crop is used by existing batches. Deactivate it instead."
      toast.error(err instanceof Error ? err.message : "Could not delete the crop");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          className="w-full gap-2 sm:w-auto"
          onClick={() => setFormState({ open: true, crop: null })}
        >
          <Plus className="size-4" /> Add Crop
        </Button>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          title="Could not load crops"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && crops.length === 0 && (
        <EmptyState
          title="No crops yet"
          description="Add the first crop so farmer groups can create batches."
          action={<Button onClick={() => setFormState({ open: true, crop: null })}>Add Crop</Button>}
        />
      )}

      {!isLoading && !error && crops.length > 0 && (
        <CropsTable
          crops={crops}
          onEdit={(crop) => setFormState({ open: true, crop })}
          onToggleActive={handleToggleActive}
          onDelete={setDeleteTarget}
        />
      )}

      <CropFormDialog
        open={formState.open}
        crop={formState.crop}
        onClose={() => setFormState({ open: false, crop: null })}
        onSaved={() => {
          setFormState({ open: false, crop: null });
          refresh();
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this crop?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be removed. This only works while no batch uses it.`
            : undefined
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        onConfirm={handleDelete}
      />
    </div>
  );
}
