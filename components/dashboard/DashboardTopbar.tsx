"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { authClient, SESSION_UPDATED_EVENT } from "@/lib/auth-client";

// Page titles for the top bar.
const TITLE_BY_PATH: Record<string, string> = {
  "/dashboard/user": "Customer Overview",
  "/dashboard/user/orders": "My Orders",
  "/dashboard/user/payments": "Payment History",
  "/dashboard/operator": "Operator Overview",
  "/dashboard/operator/add-batch": "Add Harvest Batch",
  "/dashboard/operator/my-batches": "My Harvest Batches",
  "/dashboard/admin": "Admin Overview",
  "/dashboard/admin/crops": "Crop Management",
  "/dashboard/admin/users": "User Management",
  "/dashboard/admin/batches": "Batch Management",
  "/dashboard/admin/orders": "Order Management",
  "/dashboard/admin/transactions": "Transactions",
  "/dashboard/profile": "Profile Settings",
};

// Titles for dynamic routes (matched by prefix, longest first).
const TITLE_BY_PREFIX: Array<[string, string]> = [
  ["/dashboard/operator/my-batches/", "Batch Buyer List"],
  ["/dashboard/admin/orders/", "Order Details"],
];

// Top bar of the dashboard: menu trigger, page title,
// market link and the signed-in profile with a role badge.
export function DashboardTopbar() {
  const pathname = usePathname();
  const { data: session, refetch } = authClient.useSession();

  // A profile save updates the session on the server, but useSession()
  // keeps its own store - refetch when the profile page announces it.
  useEffect(() => {
    const refresh = () => void refetch();
    window.addEventListener(SESSION_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(SESSION_UPDATED_EVENT, refresh);
  }, [refetch]);

  const user = session?.user;
  const title =
    TITLE_BY_PATH[pathname] ??
    TITLE_BY_PREFIX.find(([prefix]) => pathname.startsWith(prefix))?.[1] ??
    "Dashboard";
  const initial = (user?.name ?? "U").charAt(0).toUpperCase();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger />
        <h1 className="truncate font-heading text-lg sm:text-xl">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/batches"
          className="hidden items-center gap-1 text-sm text-muted-foreground hover:text-foreground sm:flex"
        >
          Browse Market <ExternalLink className="size-3.5" />
        </Link>

        <div className="flex items-center gap-2">
          <Avatar>
            {user?.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>

          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm leading-tight font-medium">{user?.name ?? "User"}</p>
            <p className="truncate text-xs leading-tight text-muted-foreground">{user?.email}</p>
          </div>

          <Badge variant="secondary" className="hidden capitalize md:inline-flex">
            {user?.role ?? "user"}
          </Badge>
        </div>
      </div>
    </header>
  );
}
