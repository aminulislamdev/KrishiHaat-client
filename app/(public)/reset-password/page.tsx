import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Reset password - KrishiHaat",
  description: "Choose a new password for your KrishiHaat account.",
};

// The reset link from the email lands here with ?token=...
export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        KrishiHaat
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="font-heading text-3xl">Choose a new password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick something you have not used before. You will log in with it right after.
        </p>

        <div className="mt-6">
          {/* The form reads the token from the query string, so it needs Suspense. */}
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>

      <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
        Back to login
      </Link>
    </div>
  );
}
