import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ApiTokenBootstrap } from "@/components/auth/ApiTokenBootstrap";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// A warm serif for headings - it gives the marketplace an editorial feel.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KrishiHaat - Farm-to-Home Harvest Pre-Order",
  description:
    "Pre-order this season's harvest straight from verified farmer groups in Bangladesh.",
};

// The root layout only owns the document shell.
// Public pages add navbar/footer in app/(public)/layout.tsx,
// the dashboard adds its sidebar in app/dashboard/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {/* OAuth redirects cannot store the API JWT themselves - this does it. */}
        <ApiTokenBootstrap />
        {children}
        {/* sonner shows every success/error toast */}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
