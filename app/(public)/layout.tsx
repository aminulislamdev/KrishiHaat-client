import { Suspense } from "react";
import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";

// Public site pages share the marketing chrome (navbar + footer).
// Dashboard pages have their own layout, so they don't get these.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The navbar reads the pathname, which only exists at runtime.
          Suspense keeps the page prerenderable with a header placeholder. */}
      <Suspense fallback={<div className="h-16 border-b border-border bg-background" aria-hidden />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
