"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { LoaderCircle, MailCheck, MailX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { authClient } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";

type ForgotValues = { email: string };

// Step 1 of the reset: ask BetterAuth to create a token and send the link.
// emailEnabled is decided on the server: without an email sender there is no
// point in showing a form that would silently send nothing.
export function ForgotPasswordForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  // The address the link was "sent" to, or null while nothing was sent yet.
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotValues>();

  const onSubmit = async (values: ForgotValues) => {
    setIsSubmitting(true);

    const { error } = await authClient.requestPasswordReset({
      email: values.email.trim(),
      // Absolute URL: the link comes back to this exact page with ?token=.
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error(error.message ?? "Could not send the reset link");
      return;
    }

    // BetterAuth answers the same way for known and unknown emails,
    // so this page never reveals whether an account exists.
    setSentTo(values.email.trim());
    toast.success("Reset link sent");
  };

  // No email provider is configured in this deployment. Say so instead of
  // accepting an address and claiming that a link is on its way.
  if (!emailEnabled) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
          <MailX className="size-6" />
        </span>
        <p className="font-heading text-xl">Password reset by email is unavailable</p>
        <p className="text-sm text-muted-foreground">
          This deployment has no email sender configured, so we cannot send a reset link. If you
          cannot log in, contact{" "}
          <a href="mailto:hello@krishihaat.com" className="font-medium text-primary hover:underline">
            hello@krishihaat.com
          </a>
          .
        </p>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          Back to login
        </Link>
      </div>
    );
  }

  if (sentTo) {
    // Development has no mail provider either - the link goes to the console.
    const isDev = process.env.NODE_ENV !== "production";

    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
          <MailCheck className="size-6" />
        </span>
        <p className="font-heading text-xl">{isDev ? "Reset link generated" : "Check your inbox"}</p>
        <p className="text-sm text-muted-foreground">
          {isDev ? (
            <>
              Development has no email provider. If{" "}
              <span className="font-medium text-foreground">{sentTo}</span> has an account, the
              link was printed in the Next.js server console. It expires in one hour.
            </>
          ) : (
            <>
              If <span className="font-medium text-foreground">{sentTo}</span> has an account, a
              link to set a new password is on its way. The link expires in one hour.
            </>
          )}
        </p>

        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={() => setSentTo(null)}>
            Use another email
          </Button>
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="forgot-email" className="text-sm font-medium">
          Email address
        </label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
          })}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full gap-2">
        {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
        {isSubmitting ? "Sending..." : "Send reset link"}
      </Button>
    </form>
  );
}
