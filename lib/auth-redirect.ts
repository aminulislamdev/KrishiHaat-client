import { dashboardFor } from "@/lib/constants";
import { safeInternalPath } from "@/lib/redirect";

// Auth pages redirect signed-in users away, so returning to them after login
// would loop. They are never valid post-auth destinations.
const isAuthPage = (path: string): boolean => {
  const pathname = (path.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";

  return pathname === "/login" || pathname === "/register";
};

// Where to go after a successful sign-in/sign-up, or when an authenticated
// user opens an auth page: the validated callback URL unless it points back at
// an auth page, otherwise the dashboard for the role.
export const postAuthDestination = (
  redirectTo: string | null | undefined,
  role?: string | null
): string => {
  const safe = safeInternalPath(redirectTo);

  if (safe && !isAuthPage(safe)) return safe;

  return dashboardFor(role);
};

// Callback for Google OAuth, where the role is not known yet:
// the /dashboard route sends the user to their own dashboard.
export const postAuthCallback = (redirectTo: string | null | undefined): string => {
  const safe = safeInternalPath(redirectTo);

  if (safe && !isAuthPage(safe)) return safe;

  return "/dashboard";
};
