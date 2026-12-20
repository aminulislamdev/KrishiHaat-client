"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Sprout,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, clearToken } from "@/lib/auth-client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

type MenuItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

// Each role only sees its own menu.
const MENU_BY_ROLE: Record<string, MenuItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Package },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Sprout },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "Batches", icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
};

// The dashboard sidebar, built from the shadcn Sidebar primitives.
// It is dark because the sidebar tokens in globals.css are dark.
export function DashboardSidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = MENU_BY_ROLE[role] ?? MENU_BY_ROLE.user;

  const handleSignOut = async () => {
    // Ends the BetterAuth session, then forgets the API token too.
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message ?? "Could not sign out");
      return;
    }

    clearToken();
    toast.success("Signed out");
    router.replace("/login");
  };

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2 px-2 py-1.5 font-heading text-lg">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="size-4" />
          </span>
          KrishiHaat
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  {/* Base UI uses render (not asChild) to wrap a Link. */}
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    render={<Link href={item.href} />}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Public site" render={<Link href="/" />}>
              <Sprout />
              <span>Public Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" onClick={handleSignOut}>
              <LogOut />
              <span>Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      {/* The rail lets the user resize/collapse the sidebar. */}
      <SidebarRail />
    </Sidebar>
  );
}
