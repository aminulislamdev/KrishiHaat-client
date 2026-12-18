import type { ReactNode } from "react";
import { Sprout } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

// Friendly placeholder shown when a list has no data.
// It tells the user what happened and what they can do next.
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
        <Sprout className="size-6" />
      </div>
      <p className="font-heading text-lg">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
