"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Briefcase, Eye, EyeOff, LoaderCircle, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { authClient, clearToken, storeApiToken } from "@/lib/auth-client";
import { postAuthCallback, postAuthDestination } from "@/lib/auth-redirect";
import { DISTRICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { GoogleSignInButton } from "./GoogleSignInButton";

type RegisterValues = {
  name: string;
  email: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  password: string;
  confirmPassword: string;
};

// Password rule from the assignment: at least 6 characters,
// one uppercase and one lowercase letter.
const passwordRule = (value: string) => {
  if (value.length < 6) return "Use at least 6 characters";
  if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter";
  if (!/[a-z]/.test(value)) return "Add at least one lowercase letter";
  return true;
};

// Registration form: buyer (user) or farmer group (operator).
// Admin can never be chosen here.
export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // The page the visitor came from (validated before it is used).
  const callbackUrl = searchParams.get("redirect") ?? "";

  const [accountType, setAccountType] = useState<"user" | "operator">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<RegisterValues>();

  // The current BetterAuth session, used to keep signed-in users
  // away from the register page.
  const { data: session, isPending } = authClient.useSession();

  // One navigation per page load: the session effect and the submit handler
  // both use it, so a successful registration can never navigate twice.
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Already signed in (a revisit)? Skip the form entirely.
    if (isPending || !session || hasNavigated.current) return;

    hasNavigated.current = true;
    router.replace(postAuthDestination(callbackUrl, session.user.role));
  }, [isPending, session, router, callbackUrl]);

  // The confirm field and the farm name depend on other fields.
  const passwordValue = watch("password") ?? "";

  const onSubmit = async (values: RegisterValues) => {
    setIsSubmitting(true);

    try {
      // BetterAuth creates the user; extra fields come from additionalFields.
      const { data, error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        district: values.district,
        address: values.address,
        // The API stores "user" for anything that is not user/operator.
        role: accountType,
        ...(accountType === "operator" ? { farmName: values.farmName } : {}),
      });

      if (error) {
        toast.error(error.message ?? "Could not create the account");
        return;
      }

      // Claim the navigation BEFORE awaiting the token, so the session
      // effect cannot redirect first (same race as on login).
      hasNavigated.current = true;

      // Registration worked: clear all fields (both passwords too)
      // and put the role toggle back to its default.
      reset();
      setAccountType("user");
      setShowPassword(false);

      // Token storage completes BEFORE navigating.
      await storeApiToken();

      toast.success("Account created");

      // replace() keeps the register page out of the browser history.
      router.replace(postAuthDestination(callbackUrl, data?.user?.role));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);

    // The OAuth redirect cannot store the new JWT, and an old token from a
    // previous account must never be reused for this session - the global
    // bootstrap mints a fresh one after the redirect.
    clearToken();

    // Google users always get the "user" role on the server.
    const { error } = await authClient.signIn.social({
      provider: "google",
      // /dashboard routes by role once the OAuth callback returns.
      callbackURL: postAuthCallback(callbackUrl),
    });

    if (error) {
      setIsGoogleLoading(false);
      toast.error(error.message ?? "Could not start Google sign in");
    }
  };

  // Shared styles for the two role buttons.
  const roleButton = "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors";
  const activeRole = "border-primary bg-primary/15 text-foreground";
  const inactiveRole = "border-border bg-background text-muted-foreground hover:bg-muted";

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {/* Account role - buyer or farmer group */}
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">Account role</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Account role">
            <button
              type="button"
              onClick={() => setAccountType("user")}
              className={cn(roleButton, accountType === "user" ? activeRole : inactiveRole)}
              aria-pressed={accountType === "user"}
            >
              <ShoppingBasket className="size-4" /> Customer
            </button>
            <button
              type="button"
              onClick={() => setAccountType("operator")}
              className={cn(roleButton, accountType === "operator" ? activeRole : inactiveRole)}
              aria-pressed={accountType === "operator"}
            >
              <Briefcase className="size-4" /> Farm Operator
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="name"
            placeholder="e.g. Nusrat Jahan"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name", { required: "Full name is required" })}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium">
              Email address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="nusrat@example.com"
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
            <label htmlFor="phone" className="text-sm font-medium">
              Phone number
            </label>
            <Input
              id="phone"
              placeholder="+880 1711-000000"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone", { required: "Phone number is required" })}
            />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="district" className="text-sm font-medium">
              District
            </label>
            <Select
              id="district"
              aria-invalid={Boolean(errors.district)}
              {...register("district", { required: "District is required" })}
            >
              <option value="">Choose a district</option>
              {DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            {errors.district && <p className="text-xs text-destructive">{errors.district.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="address" className="text-sm font-medium">
              {accountType === "operator" ? "Farm address" : "Delivery address"}
            </label>
            <Input
              id="address"
              placeholder={accountType === "operator" ? "Farm location, upazilla" : "House, road, upazilla"}
              {...register("address")}
            />
          </div>
        </div>

        {/* Only farmer groups need a farm name */}
        {accountType === "operator" && (
          <div className="flex flex-col gap-1">
            <label htmlFor="farmName" className="text-sm font-medium">
              Farm / group name
            </label>
            <Input
              id="farmName"
              placeholder="e.g. Barind Mango Growers"
              aria-invalid={Boolean(errors.farmName)}
              {...register("farmName", {
                validate: (value) =>
                  accountType !== "operator" || Boolean(value?.trim()) || "Farm name is required for operators",
              })}
            />
            {errors.farmName && <p className="text-xs text-destructive">{errors.farmName.message}</p>}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create password"
                autoComplete="new-password"
                className="pr-10"
                aria-invalid={Boolean(errors.password)}
                {...register("password", { validate: passwordRule })}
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
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="confirmPassword" className="text-sm font-medium">
              Confirm password
            </label>
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Repeat password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword", {
                validate: (value) => value === passwordValue || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : "Create KrishiHaat Account"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleSignInButton isLoading={isGoogleLoading} onClick={handleGoogleSignIn} />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login${callbackUrl ? `?redirect=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
