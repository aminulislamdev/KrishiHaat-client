"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UsersTable } from "@/components/dashboard/UsersTable";
import { PaginationControls } from "@/components/batches/PaginationControls";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { verifyOperatorUser } from "@/lib/api/admin";
import { getAdminUsers, type AdminUsersResult } from "@/lib/api/admin";
import { getToken } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/api/users";
import { cn } from "@/lib/utils";

// Role filter tabs. The value is sent to the API as ?role=.
const ROLE_TABS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Customers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

// Admin user management: filter by role and verify/unverify operators.
export default function AdminUsersPage() {
  const [result, setResult] = useState<AdminUsersResult | null>(null);
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const token = getToken();
    if (!token) {
      setError("Please log in again to manage users.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // The role filter and paging run on the server (?role=&page=).
    getAdminUsers(token, role || undefined, page)
      .then((data) => {
        if (!isCancelled) setResult(data);
      })
      .catch((err: unknown) => {
        if (!isCancelled) setError(err instanceof Error ? err.message : "Could not load users");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [role, page, reloadKey]);

  const users = result?.users ?? [];

  const refresh = () => setReloadKey((key) => key + 1);

  const handleToggleVerification = async (user: UserProfile) => {
    const token = getToken();
    if (!token) return;

    setUpdatingId(user._id);
    try {
      await verifyOperatorUser(token, user._id, !user.isVerified);
      toast.success(user.isVerified ? "Operator unverified" : "Operator verified");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the operator");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Role tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-2">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setPage(1);
              setRole(tab.value);
            }}
            aria-pressed={role === tab.value}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm transition-colors",
              role === tab.value
                ? "bg-primary/15 font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          title="Could not load users"
          description={error}
          action={
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        />
      )}

      {!isLoading && !error && users.length === 0 && (
        <EmptyState
          title="No users with this role"
          description="Try another role tab."
          action={
            <Button variant="outline" onClick={() => setRole("")}>
              Show all roles
            </Button>
          }
        />
      )}

      {!isLoading && !error && users.length > 0 && (
        <UsersTable
          users={users}
          onToggleVerification={handleToggleVerification}
          updatingId={updatingId}
        />
      )}

      {!isLoading && !error && result && (
        <PaginationControls page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
