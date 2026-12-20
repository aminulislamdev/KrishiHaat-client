"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { PaymentSkeleton } from "./PaymentCard";

// One guard for all three payment pages: wait for the session,
// send visitors to login, and stop non-buyers with a clear message.
export function PaymentGate({
  redirectTo,
  children,
}: {
  redirectTo: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // Only a visitor is redirected. A logged-in user is never sent
  // to /login while the session is still hydrating.
  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/login?redirect=${encodeURIComponent(redirectTo)}`);
    }
  }, [isPending, session, redirectTo, router]);

  // Loading (or redirecting): skeleton, never a flash of the login card.
  if (isPending || !user) return <PaymentSkeleton />;

  // Only buyers have orders, so operators and admins get an explanation.
  if (user.role !== "user") {
    return (
      <EmptyState
        title="Buyer accounts only"
        description={`You are signed in as ${user.name ?? "a user"} (${user.role ?? "user"}). Payment results belong to customer accounts.`}
        action={
          <Link href="/dashboard/profile" className={buttonVariants({ variant: "outline" })}>
            View profile
          </Link>
        }
      />
    );
  }

  return <>{children}</>;
}
