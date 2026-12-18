import type { ComponentProps } from "react";
import { Button as UiButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// App-wide default button.
// Screens use this instead of the raw ui primitive, so the main
// call-to-action style can change in one place.
export function Button({ className, size = "lg", ...props }: ComponentProps<typeof UiButton>) {
  return <UiButton size={size} className={cn("px-5 font-medium", className)} {...props} />;
}
