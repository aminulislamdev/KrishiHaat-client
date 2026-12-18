import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// A small farm scene drawn with SVG shapes (no image file needed).
function FarmIllustration() {
  return (
    <svg viewBox="0 0 200 140" className="h-40 w-auto" role="img" aria-label="A field with a young sprout">
      {/* sun */}
      <circle cx="150" cy="35" r="18" className="fill-secondary" />
      {/* hills */}
      <path d="M0 110 Q 60 70 120 110 T 200 110 V 140 H 0 Z" className="fill-primary/30" />
      <path d="M0 120 Q 80 90 200 120 V 140 H 0 Z" className="fill-primary/60" />
      {/* sprout */}
      <g strokeWidth="3" strokeLinecap="round">
        <path d="M100 120 V 85" className="stroke-foreground" fill="none" />
        <path d="M100 95 C 85 95 78 85 78 75 C 92 75 100 85 100 95 Z" className="fill-primary stroke-foreground" />
        <path d="M100 100 C 115 100 122 90 122 80 C 108 80 100 90 100 100 Z" className="fill-primary stroke-foreground" />
      </g>
    </svg>
  );
}

// Custom 404 page - Next shows it for every unknown route.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <FarmIllustration />
      <p className="font-heading text-5xl">404</p>
      <h1 className="font-heading text-2xl">This field is empty</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or was moved.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
        Back to Home
      </Link>
    </main>
  );
}
