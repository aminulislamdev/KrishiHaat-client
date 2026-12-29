"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { authClient, clearToken, storeApiToken } from "@/lib/auth-client";
import { postAuthCallback, postAuthDestination } from "@/lib/auth-redirect";
import { safeInternalPath } from "@/lib/redirect";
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

  // Go back to the page the user wanted (?redirect=...), otherwise the
  // dashboard is used below. Only internal paths are accepted - an absolute
  // URL would turn the login link into an open redirect.
  const redirectTo = safeInternalPath(searchParams.get("redirect")) ?? "";
  // BetterAuth redirects failed OAuth callbacks to /login?error=... - tell the
  // user to retry instead of showing a blank form after a state failure.
  const authError = searchParams.get("error");

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginValues>();

  // The current BetterAuth session, used to keep signed-in users
  // away from the login page.
  const { data: session, isPending } = authClient.useSession();

  // One navigation per page load: the session effect and the submit handler
  // both use it, so a successful login can never navigate twice.
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (authError) {
      toast.error("Sign-in could not be completed. Please try again.");
    }
  }, [authError]);

  useEffect(() => {
    // Already signed in (a revisit)? Skip the form entirely - but still
    // honour the page the user came for.
    if (isPending || !session || hasNavigated.current) return;

    hasNavigated.current = true;
    router.replace(postAuthDestination(redirectTo, session.user.role));
  }, [isPending, session, router, redirectTo]);

  const onSubmit = async (values: LoginValues) => {
    setIsSubmitting(true);

    try {
      // BetterAuth checks the credentials against MongoDB.
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message ?? "Could not sign in");
        return;
      }

      // The handler owns the navigation from here on. It is claimed BEFORE
      // any await, otherwise the session update from signIn could make the
      // effect redirect while the API token is still being stored.
      hasNavigated.current = true;

      // Sign-in worked: clear every field (the password especially)
      // so revisiting this page never shows old input.
      reset();
      setShowPassword(false);

      // Token storage completes BEFORE navigating, so the destination page
      // can read the JWT on its first render.
      await storeApiToken();

      toast.success("Welcome back");

      // replace() keeps the login page out of the browser history.
      router.replace(postAuthDestination(redirectTo, data?.user?.role));
    } finally {
      // Stays busy until the redirect is issued; prevents a double submit.
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);

    // The OAuth redirect cannot store the new JWT, and an old token from a
    // previous account must never be reused for this session - the global
    // bootstrap mints a fresh one after the redirect.
    clearToken();

    // This redirects the browser to Google, so there is no success path.
    const { error } = await authClient.signIn.social({
      provider: "google",
      // /dashboard routes by role once the OAuth callback returns.
      callbackURL: postAuthCallback(redirectTo),
    });

    if (error) {
      setIsGoogleLoading(false);
      toast.error(error.message ?? "Could not start Google sign in");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        className="flex flex-col gap-4"
        noValidate
      >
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
        <Link
          href={`/register${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="font-medium text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
