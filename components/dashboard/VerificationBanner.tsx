import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Shown while an operator is not verified yet.
// They can log in and look around, but cannot create batches.
export function VerificationBanner() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-medium">Your account is waiting for admin verification</p>
          <p className="text-sm text-muted-foreground">
            You can create batches after you are verified.
          </p>
        </div>
      </div>

      <Link
        href="/dashboard/profile"
        className={cn(buttonVariants({ variant: "outline" }), "w-fit shrink-0")}
      >
        Review profile
      </Link>
    </div>
  );
}
