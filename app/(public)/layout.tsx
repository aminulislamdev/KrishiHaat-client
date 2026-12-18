import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";

// Public site pages share the marketing chrome (navbar + footer).
// Dashboard pages have their own layout, so they don't get these.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
