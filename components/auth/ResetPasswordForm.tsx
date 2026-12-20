"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type ResetValues = { password: string; confirmPassword: string };

// Same rule as registration, so both forms agree.
const passwordRule = (value: string) => {
  if (value.length < 6) return "Use at least 6 characters";
  if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter";
  if (!/[a-z]/.test(value)) return "Add at least one lowercase letter";
  return true;
};

// Step 2 of the reset: the email link redirects here with ?token=...
export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";
  // BetterAuth appends ?error=INVALID_TOKEN when the link is expired or used.
  const linkError = searchParams.get("error");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetValues>();

  const passwordValue = watch("password") ?? "";

  const onSubmit = async (values: ResetValues) => {
    setIsSubmitting(true);

    const { error } = await authClient.resetPassword({
      newPassword: values.password,
      token,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error(error.message ?? "Could not reset the password");
      return;
    }

    toast.success("Password updated. Log in with your new password.");
    router.replace("/login");
  };

  // No token (or a token BetterAuth already rejected): ask for a new link.
  if (!token || linkError) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="font-heading text-xl">This reset link is not valid</p>
        <p className="text-sm text-muted-foreground">
          It may have expired (links last one hour) or already been used. Request a new one and
          try again.
        </p>
        <Link href="/forgot-password" className={buttonVariants()}>
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="reset-password" className="text-sm font-medium">
          New password
        </label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a new password"
          aria-invalid={Boolean(errors.password)}
          {...register("password", { validate: passwordRule })}
        />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="reset-confirm" className="text-sm font-medium">
          Confirm password
        </label>
        <Input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat the new password"
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword", {
            validate: (value) => value === passwordValue || "Passwords do not match",
          })}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
        {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
        {isSubmitting ? "Saving..." : "Set new password"}
      </Button>
    </form>
  );
}
