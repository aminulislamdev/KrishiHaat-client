import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Leaf } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Login - KrishiHaat",
  description: "Sign in to manage your harvest pre-orders or farm batches.",
};

// Login page: a centered card with the logo on top,
// and a quiet link back home below it.
export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        KrishiHaat
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="font-heading text-3xl">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to manage your harvest pre-orders or farm batches.
        </p>

        <div className="mt-6">
          {/* LoginForm reads the ?redirect= param, so it needs Suspense. */}
          <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>

      <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
        Back to KrishiHaat Home
      </Link>
    </div>
  );
}
