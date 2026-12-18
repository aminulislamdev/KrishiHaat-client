"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { authClient, storeApiToken } from "@/lib/auth-client";
import { GoogleSignInButton } from "./GoogleSignInButton";

type LoginValues = {
  email: string;
  password: string;
};

// Email + password and Google sign in.
// Validation is manual (react-hook-form rules), no zod.
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Go back to the page the user wanted (?redirect=...), else home.
  const redirectTo = searchParams.get("redirect") ?? "/";

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>();

  const onSubmit = async (values: LoginValues) => {
    setIsSubmitting(true);

    // BetterAuth checks the credentials against MongoDB.
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error(error.message ?? "Could not sign in");
      return;
    }

    // Store the API JWT before navigating, so the navbar knows the user.
    await storeApiToken();

    toast.success("Welcome back");
    router.push(redirectTo);
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);

    // This redirects the browser to Google, so there is no success path.
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo,
    });

    if (error) {
      setIsGoogleLoading(false);
      toast.error(error.message ?? "Could not start Google sign in");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
            })}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              className="pr-10"
              aria-invalid={Boolean(errors.password)}
              {...register("password", { required: "Password is required" })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : "Sign In"}
        </Button>
      </form>

      {/* Divider between the two sign-in methods */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleSignInButton isLoading={isGoogleLoading} onClick={handleGoogleSignIn} />

      <p className="text-center text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
