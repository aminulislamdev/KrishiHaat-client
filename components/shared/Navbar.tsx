"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Leaf, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient, clearToken, SESSION_UPDATED_EVENT } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

// Where each role's dashboard lives.
const DASHBOARD_BY_ROLE: Record<string, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // BetterAuth session.
  // The hook updates its own store after sign in / sign out,
  // so the navbar changes without a page refresh.
  const { data: session, isPending, refetch } = authClient.useSession();

  // A profile save updates the session on the server, but useSession()
  // keeps its own store - refetch when the profile page announces it.
  useEffect(() => {
    const refresh = () => void refetch();
    window.addEventListener(SESSION_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(SESSION_UPDATED_EVENT, refresh);
  }, [refetch]);

  const user = session?.user;
  const dashboardHref = DASHBOARD_BY_ROLE[user?.role ?? "user"] ?? "/dashboard/user";
  const initial = (user?.name ?? "U").charAt(0).toUpperCase();

  const handleSignOut = async () => {
    setIsSigningOut(true);

    // This ends the BetterAuth session on the server (cookie cleared).
    const { error } = await authClient.signOut();
    setIsSigningOut(false);

    if (error) {
      toast.error(error.message ?? "Could not sign out");
      return;
    }

    // The Express API token is useless without the session - forget it too.
    clearToken();

    toast.success("Signed out");
    setIsMenuOpen(false);
    // Refresh server components as well, so nothing keeps the old session.
    router.refresh();
  };

  // "/" only matches exactly; other links match their sub-pages too.
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-heading text-xl">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="size-5" />
          </span>
          KrishiHaat
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "text-sm transition-colors hover:text-primary",
                  isActive(link.href) ? "font-medium text-primary" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            // Loading: keep the space so nothing flickers between states.
            <div className="size-9 animate-pulse rounded-full bg-muted" aria-label="Loading user" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3">
                  <Avatar>
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name ?? "Profile"} />
                    ) : null}
                    <AvatarFallback>{initial}</AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate text-sm font-medium">{user.name}</span>
                </span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col gap-1 px-1.5 py-1.5">
                  <span className="truncate text-sm font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  <Badge variant="secondary" className="w-fit capitalize">
                    {user.role ?? "user"}
                  </Badge>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => router.push(dashboardHref)}>
                  <LayoutDashboard /> Dashboard
                </DropdownMenuItem>

                <DropdownMenuItem
                  variant="destructive"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                >
                  <LogOut /> {isSigningOut ? "Signing out..." : "Sign Out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>
                Login
              </Link>
              <Link href="/register" className={cn(buttonVariants())}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <ul className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "block text-sm",
                    isActive(link.href) ? "font-medium text-primary" : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {isPending ? (
              <div className="h-16 animate-pulse rounded-xl bg-muted" aria-label="Loading user" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3">
                  <Avatar>
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name ?? "Profile"} />
                    ) : null}
                    <AvatarFallback>{initial}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <Badge variant="secondary" className="capitalize">
                      {user.role ?? "user"}
                    </Badge>
                  </div>
                </div>

                <Link
                  href={dashboardHref}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className={cn(buttonVariants({ variant: "ghost" }), "w-full text-destructive")}
                >
                  {isSigningOut ? "Signing out..." : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                >
                  Login
                </Link>
                <Link href="/register" className={cn(buttonVariants(), "w-full")}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
