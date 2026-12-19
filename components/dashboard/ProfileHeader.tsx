import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { UserProfile } from "@/lib/api/users";

// Format a date safely (a bad value must not crash the page).
const formatMemberSince = (value?: string) => {
  if (!value) return "unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "unknown" : format(date, "MMMM yyyy");
};

// The read-only top of the profile page: who you are and what role you have.
// The verification badge only makes sense for operators (admins verify them).
export function ProfileHeader({ profile }: { profile: UserProfile }) {
  const isOperator = profile.role === "operator";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Avatar size="lg" className="size-16">
        {profile.image ? (
          <AvatarImage src={profile.image} alt={profile.name ?? "Profile"} />
        ) : null}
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

          {/* Operators only: verified or still waiting for an admin. */}
          {isOperator &&
            (profile.isVerified ? (
              <Badge variant="outline" className="border-success/30 bg-success/15 text-success">
                Verified
              </Badge>
            ) : (
              <Badge variant="outline" className="border-warning/30 bg-warning/15 text-warning">
                Pending
              </Badge>
            ))}
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          Member since {formatMemberSince(profile.createdAt)}
        </p>
      </div>
    </div>
  );
}
