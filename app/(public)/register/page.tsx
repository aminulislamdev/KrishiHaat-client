import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Register - KrishiHaat",
  description: "Create a KrishiHaat account as a buyer or a farmer group.",
};

// Register page: same centered card idea as the login page,
// but a little wider because the form has two-column rows.
export default function RegisterPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 font-heading text-xl">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        KrishiHaat
      </Link>

      <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="font-heading text-3xl">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Join as a household buyer or a verified farm operator.
        </p>

        <div className="mt-6">
          {/* RegisterForm reads ?redirect=, so it needs a Suspense boundary. */}
          <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>

      <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
        Back to KrishiHaat Home
      </Link>
    </div>
  );
}
