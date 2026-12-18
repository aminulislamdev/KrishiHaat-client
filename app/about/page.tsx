import type { Metadata } from "next";
import { AboutCTA } from "@/components/about/AboutCTA";
import { AboutHero } from "@/components/about/AboutHero";
import { AudienceSection } from "@/components/about/AudienceSection";
import { HarvestSteps } from "@/components/about/HarvestSteps";
import { ImpactSection } from "@/components/about/ImpactSection";
import { MarketplaceSnapshot } from "@/components/about/MarketplaceSnapshot";

export const metadata: Metadata = {
  title: "About - KrishiHaat",
  description:
    "Why KrishiHaat exists: a farm-to-home harvest pre-order marketplace that shortens the road from Bangladeshi farms to city kitchens.",
};

// The About page: each section is its own small component.
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <HarvestSteps />
      <AudienceSection />
      <ImpactSection />
      <MarketplaceSnapshot />
      <AboutCTA />
    </>
  );
}
