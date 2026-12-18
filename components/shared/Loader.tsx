import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// Small spinning indicator used while data is loading.
export function Loader({ className }: { className?: string }) {
  return (
    <LoaderCircle
      className={cn("size-6 animate-spin text-primary", className)}
      aria-label="Loading"
    />
  );
}
