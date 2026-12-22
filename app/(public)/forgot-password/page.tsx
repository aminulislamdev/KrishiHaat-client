import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password - KrishiHaat",
  description: "Request a password reset link for your KrishiHaat account.",
};

// Centered auth card, same layout as the login page.
export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        KrishiHaat
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="font-heading text-3xl">Forgot your password?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the email on your account and we will send a link to set a new password.
        </p>

        <div className="mt-6">
          {/* No email sender is configured for production yet. The form hides
              itself there instead of pretending a link was sent; development
              prints the real link in the Next.js console. */}
          <ForgotPasswordForm emailEnabled={process.env.NODE_ENV !== "production"} />
        </div>
      </div>

      <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
        Back to login
      </Link>
    </div>
  );
}
