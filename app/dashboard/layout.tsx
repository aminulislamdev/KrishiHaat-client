"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { Button } from "@/components/shared/Button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { authClient, ensureApiToken } from "@/lib/auth-client";
import { dashboardFor } from "@/lib/constants";

// Shared dashboard shell: guards every dashboard route
// and renders the shadcn sidebar + top bar.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The shell reads usePathname(), which only exists at runtime.
  // Suspense lets the route prerender a skeleton instead of blocking.
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

function DashboardShellSkeleton() {
  return (
    <div className="flex w-full gap-4 p-4">
      <Skeleton className="hidden h-96 w-64 md:block" />
      <Skeleton className="h-96 flex-1" />
    </div>
  );
}

// Shown when the BetterAuth session exists but the token bridge failed.
function TokenErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
        <h2 className="font-heading text-xl">We could not prepare your session</h2>
        <p className="text-sm text-muted-foreground">
          You are signed in, but the API token could not be created. Check your connection and try
          again.
        </p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </div>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  // Every dashboard page calls the Express API with its own JWT. Email/password
  // login stores it, but an OAuth redirect cannot run code afterwards, so the
  // shell waits here until a token exists instead of rendering pages that
  // would immediately answer "Please log in again".
  const [tokenState, setTokenState] = useState<"checking" | "ready" | "failed">("checking");
  const [tokenAttempt, setTokenAttempt] = useState(0);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    ensureApiToken()
      .then((token) => {
        if (!cancelled) setTokenState(token ? "ready" : "failed");
      })
      .catch(() => {
        if (!cancelled) setTokenState("failed");
      });

    return () => {
      cancelled = true;
    };
  }, [isPending, session, tokenAttempt]);

  useEffect(() => {
    // Wait for the session before deciding anything - a reload must
    // never send a logged-in user to the login page.
    if (isPending) return;

    if (!session) {
      router.replace("/login?redirect=" + encodeURIComponent(pathname));
      return;
    }

    const ownDashboard = dashboardFor(session.user.role);

    if (pathname === "/dashboard") {
      router.replace(ownDashboard);
      return;
    }

    // "/dashboard/profile" is shared by every role.
    const isSharedRoute = pathname.startsWith("/dashboard/profile");
    if (!isSharedRoute && !pathname.startsWith(ownDashboard)) {
      router.replace(ownDashboard);
    }
  }, [isPending, session, pathname, router]);

  // Loading or not allowed (yet): skeleton only, never the login page.
  if (isPending || !session || tokenState === "checking") {
    return <DashboardShellSkeleton />;
  }

  // The session is valid but the API JWT could not be created. Retrying is
  // better than sending the user to the login page, where nothing is wrong.
  if (tokenState === "failed") {
    return <TokenErrorState onRetry={() => setTokenAttempt((attempt) => attempt + 1)} />;
  }

  const role = session.user.role ?? "user";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <DashboardSidebar role={role} />

        <SidebarInset>
          <DashboardTopbar />
          <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
