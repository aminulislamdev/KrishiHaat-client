import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/shared/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { UserProfile } from "@/lib/api/users";
import { cn } from "@/lib/utils";
import Image from "next/image";

// Joined date from the API's createdAt (a bad value must not crash the table).
const formatJoined = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "d MMM yyyy");
};

// Role pill colors: one map so every screen matches.
const ROLE_STYLES: Record<string, string> = {
  user: "border-border bg-muted text-muted-foreground",
  operator: "border-primary/30 bg-primary/15 text-primary",
  admin: "border-foreground/20 bg-foreground/10 text-foreground",
};

function RoleBadge({ role }: { role?: string }) {
  const value = role ?? "user";

  return (
    <Badge variant="outline" className={cn("capitalize", ROLE_STYLES[value] ?? ROLE_STYLES.user)}>
      {value}
    </Badge>
  );
}

function VerificationBadge({ user }: { user: UserProfile }) {
  // Only operators have a verification state. Everyone else is simply active.
  if (user.role !== "operator") {
    return (
      <Badge variant="outline" className="border-success/30 bg-success/15 text-success">
        Active
      </Badge>
    );
  }

  return user.isVerified ? (
    <Badge variant="outline" className="border-success/30 bg-success/15 text-success">
      Verified
    </Badge>
  ) : (
    <Badge variant="outline" className="border-warning/30 bg-warning/15 text-warning">
      Pending review
    </Badge>
  );
}

type UsersTableProps = {
  users: UserProfile[];
  onToggleVerification: (user: UserProfile) => void;
  // The id currently being updated (its button shows a busy state).
  updatingId: string | null;
};

// Every account with its role; only operators get a verify control.
export function UsersTable({ users, onToggleVerification, updatingId }: UsersTableProps) {
  const renderControls = (user: UserProfile) => {
    // Buyers and admins have no verification action.
    if (user.role !== "operator") {
      return <span className="text-xs text-muted-foreground">No action</span>;
    }

    return (
      <Button
        size="sm"
        variant={user.isVerified ? "outline" : "default"}
        disabled={updatingId === user._id}
        onClick={() => onToggleVerification(user)}
      >
        {updatingId === user._id
          ? "Updating..."
          : user.isVerified
            ? "Revoke"
            : "Verify operator"}
      </Button>
    );
  };

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name / farm</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>District</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead>Controls</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt=""
                          width={36}
                          height={36}
                          className="size-full object-cover"
                        />
                      ) : (
                        (user.name ?? "U").charAt(0).toUpperCase()
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{user.name ?? "-"}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email ?? "-"}</p>
                      {user.farmName && (
                        <p className="truncate text-xs text-primary">{user.farmName}</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <RoleBadge role={user.role} />
                </TableCell>
                <TableCell>{user.district ?? "-"}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatJoined(user.createdAt)}
                </TableCell>
                <TableCell>
                  <VerificationBadge user={user} />
                </TableCell>
                <TableCell>{renderControls(user)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {users.map((user) => (
          <li key={user._id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{user.name ?? "-"}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email ?? "-"}</p>
              </div>
              <RoleBadge role={user.role} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{user.district ?? "-"}</span>
              {user.farmName && <span>{user.farmName}</span>}
              <span>Joined {formatJoined(user.createdAt)}</span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <VerificationBadge user={user} />
              {renderControls(user)}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
