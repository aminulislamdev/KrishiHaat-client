"use client";

import { useEffect, useState } from "react";
import { BatchForm } from "@/components/dashboard/BatchForm";
import { VerificationBanner } from "@/components/dashboard/VerificationBanner";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getCrops, type Crop } from "@/lib/api/crops";
import { getMe, type UserProfile } from "@/lib/api/users";
import { getToken } from "@/lib/auth-client";

// Add Batch page: the form is always visible, but only a verified
// operator can use it (the API blocks writes from unverified ones too).
export default function AddBatchPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.resolve()
      .then(() => {
        const token = getToken();
        if (!token) throw new Error("Please log in again to add a batch.");

        // The crop list is public; the profile tells us about verification.
        return Promise.all([getCrops(), getMe(token)]);
      })
      .then(([cropsData, profileData]) => {
        setCrops(cropsData);
        setProfile(profileData);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load this page")
      )
      .finally(() => setIsLoading(false));
  }, []);

  // If an admin verifies the account while this tab is open,
  // re-check the profile when the user comes back to the tab.
  // visibilitychange also covers mobile and tab switching.
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const refreshProfile = () => {
      getMe(token)
        .then(setProfile)
        .catch(() => {
          // A failed refresh should not break the page.
        });
    };

    window.addEventListener("focus", refreshProfile);
    document.addEventListener("visibilitychange", refreshProfile);
    return () => {
      window.removeEventListener("focus", refreshProfile);
      document.removeEventListener("visibilitychange", refreshProfile);
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {/* Loading */}
      {isLoading && (
        <>
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </>
      )}

      {/* Error */}
      {!isLoading && error && (
        <EmptyState
          title="Could not load this page"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && (
        <>
          {/* The notice stays on top; the form below stays visible but disabled. */}
          {profile && !profile.isVerified && <VerificationBanner />}

          {/* The form is always shown once the profile is loaded, even without
              crops - otherwise a verified operator would see nothing. */}
          <BatchForm crops={crops} isVerified={Boolean(profile?.isVerified)} />
        </>
      )}
    </div>
  );
}
