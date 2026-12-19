"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/shared/Input";
import { getMe, type UserProfile } from "@/lib/api/users";
import { getToken } from "@/lib/auth-client";

// Format a date safely (a bad value must not crash the page).
const formatMemberSince = (value?: string) => {
  if (!value) return "unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "unknown" : format(date, "MMMM yyyy");
};

// One shared profile page for buyers, operators and admins.
// Step 1 is read-only; editing comes in a later step.
export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      setError("Please log in again to see your profile.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // The API derives the user from the token - no id is ever sent.
    getMe(token)
      .then((data) => {
        if (!isCancelled) setProfile(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : "Could not load your profile");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  // Retry without a full page reload.
  const retry = () => setReloadKey((key) => key + 1);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {/* Error with retry */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load your profile"
          description={error}
          action={
            <Button variant="outline" onClick={retry}>
              Try again
            </Button>
          }
        />
      )}

      {/* Profile */}
      {!isLoading && !error && profile && (
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar size="lg" className="size-16">
              {profile.image ? <AvatarImage src={profile.image} alt={profile.name ?? "Profile"} /> : null}
              <AvatarFallback className="text-lg">
                {(profile.name ?? "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-xl">{profile.name ?? "User"}</h2>
                <Badge variant="secondary" className="capitalize">
                  {profile.role ?? "user"}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Member since {formatMemberSince(profile.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="profile-email" className="text-sm font-medium">
                Email
              </label>
              <Input id="profile-email" value={profile.email ?? ""} disabled />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="profile-role" className="text-sm font-medium">
                Role
              </label>
              <Input id="profile-role" value={profile.role ?? "user"} disabled className="capitalize" />
            </div>
          </div>

          {/* Operators only: their verification state belongs to the profile. */}
          {profile.role === "operator" && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-2 text-sm">
              <ShieldCheck className="size-4 shrink-0 text-primary" />
              {profile.isVerified
                ? "Your farm account is verified."
                : "Your farm account is waiting for admin verification."}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
