"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { updateMe, type UserProfile } from "@/lib/api/users";
import { getToken, refreshSession } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/constants";
import { ImageUploadField } from "./ImageUploadField";

// The fields the form edits. Email and role are deliberately missing:
// the API treats them as immutable, so they can never be sent.
type ProfileValues = {
  name: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  image: string;
};

// Turn a profile document into form values (used on load and after save).
const toFormValues = (profile: UserProfile): ProfileValues => ({
  name: profile.name ?? "",
  phone: profile.phone ?? "",
  district: profile.district ?? "",
  address: profile.address ?? "",
  farmName: profile.farmName ?? "",
  image: profile.image ?? "",
});

// The editable part of the profile page, shared by user, operator and admin.
export function ProfileForm({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: (updated: UserProfile) => void;
}) {
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileValues>({ defaultValues: toFormValues(profile) });

  // The URL is the single source of truth for the image preview,
  // whether it came from an upload or from the text input below.
  const imageUrl = watch("image") ?? "";

  const onSubmit = async (values: ProfileValues) => {
    const token = getToken();
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateMe(token, {
        name: values.name.trim(),
        image: values.image.trim(),
        phone: values.phone.trim(),
        district: values.district,
        address: values.address.trim(),
        // Only operators have a farm name (the API answers 400 otherwise).
        ...(profile.role === "operator" ? { farmName: values.farmName.trim() } : {}),
      });

      reset(toFormValues(updated)); // the server values win
      onSaved(updated); // lets the header show the new name right away
      toast.success("Profile updated");

      // The navbar and topbar read the BetterAuth session, so refresh it
      // to show the new name and photo without a logout.
      try {
        await refreshSession();
      } catch {
        // The UI refreshes on the next window focus anyway.
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update your profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-5" noValidate>
      {/* Image: ImgBB upload when the key works, URL input as the fallback. */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Profile image</p>
        <ImageUploadField
          id="profile-photo"
          label="Click to upload profile photo"
          alt="Profile photo preview"
          value={imageUrl}
          onChange={(url) => setValue("image", url)}
        />
        <Input
          value={imageUrl}
          onChange={(event) => setValue("image", event.target.value)}
          placeholder="Or paste an image URL (https://...)"
          aria-label="Profile image URL"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="profile-name"
            aria-invalid={Boolean(errors.name)}
            {...register("name", {
              validate: (value) => Boolean(value?.trim()) || "Name is required",
            })}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-phone" className="text-sm font-medium">
            Phone number
          </label>
          <Input
            id="profile-phone"
            placeholder="01XXXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone", {
              // Optional, but a filled value must look like a phone number.
              validate: (value) =>
                !value?.trim() ||
                /^[0-9+\-\s]{6,20}$/.test(value.trim()) ||
                "Enter a valid phone number",
            })}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-district" className="text-sm font-medium">
            District
          </label>
          <Select id="profile-district" {...register("district")}>
            <option value="">Choose a district</option>
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-address" className="text-sm font-medium">
            Address
          </label>
          <Input id="profile-address" placeholder="House, road, area" {...register("address")} />
        </div>
      </div>

      {/* Farm name exists only for operators. */}
      {profile.role === "operator" && (
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-farm" className="text-sm font-medium">
            Farm / group name
          </label>
          <Input
            id="profile-farm"
            placeholder="e.g. Barind Mango Growers"
            aria-invalid={Boolean(errors.farmName)}
            {...register("farmName", {
              validate: (value) => Boolean(value?.trim()) || "Farm name is required",
            })}
          />
          {errors.farmName && <p className="text-xs text-destructive">{errors.farmName.message}</p>}
        </div>
      )}

      {/* Read-only account fields: shown, never editable. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="profile-email" className="text-sm font-medium">
            Email
          </label>
          <Input id="profile-email" value={profile.email ?? ""} disabled />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="profile-role" className="text-sm font-medium">
            Role
          </label>
          <Input id="profile-role" value={profile.role ?? "user"} disabled className="capitalize" />
        </div>
      </div>

      {/* Operators only: a banner while an admin has not verified them. */}
      {profile.role === "operator" && !profile.isVerified && (
        <div className="flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-2 text-sm">
          <ShieldCheck className="size-4 shrink-0 text-primary" />
          Your farm account is waiting for admin verification.
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving} className="w-full gap-2 sm:w-auto">
          {isSaving && <LoaderCircle className="size-4 animate-spin" />}
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
