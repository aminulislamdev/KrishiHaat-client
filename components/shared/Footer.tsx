import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { Globe, Leaf, Mail, MapPin, Phone } from "lucide-react";
import { CROP_CATEGORIES } from "@/lib/constants";

// Minimal X logo. lucide no longer ships brand icons,
// so we draw it ourselves to match the latest X rebrand.
function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

// Site-wide footer: brand, links, categories and contact.
export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2 font-heading text-lg">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="size-5" />
            </span>
            KrishiHaat
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Pre-order this season&apos;s harvest straight from verified farmer groups across
            Bangladesh.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">Quick links</h3>
          <ul className="flex flex-col gap-2">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Crop categories */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">Crop categories</h3>
          <ul className="flex flex-col gap-2">
            {CROP_CATEGORIES.map((category) => (
              <li key={category} className="text-sm text-muted-foreground">
                {category}
              </li>
            ))}
          </ul>
        </div>

        {/* Contact + socials */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Contact</h3>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-4" /> hello@krishihaat.com
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="size-4" /> +880 1700-000000
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" /> Dhaka, Bangladesh
          </p>

          <div className="mt-1 flex items-center gap-4">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="text-muted-foreground hover:text-foreground"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href="https://krishihaat.vercel.app"
              target="_blank"
              rel="noreferrer"
              aria-label="Website"
              className="text-muted-foreground hover:text-foreground"
            >
              <Globe className="size-4" />
            </a>
            <a
              href="mailto:hello@krishihaat.com"
              aria-label="Email"
              className="text-muted-foreground hover:text-foreground"
            >
              <Mail className="size-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        {/* The year is request-time data, so it streams in a tiny boundary
            instead of blocking the prerender of every page. */}
        <Suspense fallback="© KrishiHaat. All rights reserved.">
          <CopyrightYear />
        </Suspense>
      </div>
    </footer>
  );
}

// Reads the current year at request time (io() is required by Cache Components).
async function CopyrightYear() {
  await io();
  return <>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</>;
}
