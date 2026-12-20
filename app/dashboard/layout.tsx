"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";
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

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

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
  if (isPending || !session) {
    return <DashboardShellSkeleton />;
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
