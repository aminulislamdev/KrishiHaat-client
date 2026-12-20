"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The same field scene as the 404 page, but the sprout droops.
function WiltedFieldIllustration() {
  return (
    <svg viewBox="0 0 200 140" className="h-40 w-auto" role="img" aria-label="A field with a drooping sprout">
      {/* sun behind a cloud */}
      <circle cx="150" cy="35" r="18" className="fill-secondary" />
      <path d="M120 40 Q 128 24 144 30 Q 150 16 164 22 Q 178 24 176 40 Z" className="fill-muted-foreground/30" />
      {/* hills */}
      <path d="M0 110 Q 60 70 120 110 T 200 110 V 140 H 0 Z" className="fill-primary/30" />
      <path d="M0 120 Q 80 90 200 120 V 140 H 0 Z" className="fill-primary/60" />
      {/* drooping sprout */}
      <g strokeWidth="3" strokeLinecap="round">
        <path d="M100 120 V 88" className="stroke-foreground" fill="none" />
        <path d="M100 98 C 86 98 78 106 76 116 C 90 118 100 108 100 98 Z" className="fill-primary stroke-foreground" />
        <path d="M100 104 C 112 106 118 114 118 122 C 106 122 100 114 100 104 Z" className="fill-primary/70 stroke-foreground" />
      </g>
    </svg>
  );
}

// Root error boundary: Next renders this when a page below the root
// layout throws. It must be a client component to use reset().
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // The full error goes to the developer console, never to the screen.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <WiltedFieldIllustration />
      <h1 className="font-heading text-2xl">Something went wrong in the field</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This page could not be loaded. It is usually temporary, so try again. If it keeps
        happening, go back home and return in a moment.
      </p>

      {/* A digest is a safe reference id, not the error details. */}
      {error.digest && (
        <p className="text-xs text-muted-foreground">Reference: {error.digest}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset} className="gap-2">
          <RotateCcw className="size-4" />
          Try Again
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
          Back to Home
        </Link>
      </div>
    </main>
  );
}
