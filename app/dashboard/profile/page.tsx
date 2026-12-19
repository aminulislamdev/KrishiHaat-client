"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { ProfileHeader } from "@/components/dashboard/ProfileHeader";
import { getMe, type UserProfile } from "@/lib/api/users";
import { getToken } from "@/lib/auth-client";

// One shared profile page for buyers, operators and admins.
// The page owns loading/error state; the header and form stay reusable.
export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      // Deferred so the error state is not set during the effect itself.
      queueMicrotask(() => {
        if (isCancelled) return;
        setError("Please log in again to see your profile.");
        setIsLoading(false);
      });
      return;
    }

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
  const retry = () => {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      {/* Loading skeleton */}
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

      {/* Error card with retry */}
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

      {/* Header + edit form */}
      {!isLoading && !error && profile && (
        <section className="rounded-xl border border-border bg-card p-6">
          <ProfileHeader profile={profile} />
          <ProfileForm profile={profile} onSaved={setProfile} />
        </section>
      )}
    </div>
  );
}
