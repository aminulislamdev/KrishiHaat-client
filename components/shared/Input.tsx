import type { ComponentProps } from "react";
import { Input as UiInput } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// App-wide text input: slightly taller than the base for comfortable touch use.
export function Input({ className, ...props }: ComponentProps<"input">) {
  return <UiInput className={cn("h-10 px-3", className)} {...props} />;
}
