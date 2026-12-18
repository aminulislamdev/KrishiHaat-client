"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Leaf, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { clearToken, getToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { getMe, type UserProfile } from "@/lib/api/users";
import Image from "next/image";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/about", label: "About" },
];

// Where each role's dashboard lives.
const DASHBOARD_BY_ROLE: Record<string, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

function NavbarContent({ pathname }: { pathname: string }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Load the profile when a token is stored.
  // The JWT is our client-side identity until the BetterAuth session route exists.
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    getMe(token)
      .then(setUser)
      .catch(() => clearToken()); // expired or invalid -> forget it
  }, []);

  const handleLogout = () => {
    clearToken();
    setUser(null);
    toast.success("Logged out");
  };

  // "/" only matches exactly; other links match their sub-pages too.
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const dashboardHref = DASHBOARD_BY_ROLE[user?.role ?? "user"] ?? "/dashboard/user";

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
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3"
              >
                {user.image ? (
                  <Image src={user.image} alt={user.name ?? "Profile"} className="size-8 rounded-full object-cover" />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-sm font-semibold">
                    {(user.name ?? "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-sm font-medium">{user.name ?? "Profile"}</span>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-popover p-2 shadow-lg">
                  <div className="border-b border-border px-2 pb-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <Badge variant="secondary" className="mt-1 capitalize">
                      {user.role ?? "user"}
                    </Badge>
                  </div>
                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-destructive hover:bg-muted"
                  >
                    <LogOut className="size-4" /> Logout
                  </button>
                </div>
              )}
            </div>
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
            {user ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-sm font-semibold">
                    {(user.name ?? "U").charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{user.name}</p>
                    <Badge variant="secondary" className="capitalize">
                      {user.role ?? "user"}
                    </Badge>
                  </div>
                </div>
                <Link href={dashboardHref} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(buttonVariants({ variant: "ghost" }), "w-full text-destructive")}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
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

export function Navbar() {
  const pathname = usePathname();

  // Remount the menu state when the route changes, without setting state in an effect.
  return <NavbarContent key={pathname} pathname={pathname} />;
}
