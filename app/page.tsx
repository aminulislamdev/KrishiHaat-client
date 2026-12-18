import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { OpenBatches } from "@/components/home/OpenBatches";
import { SeasonalCrops } from "@/components/home/SeasonalCrops";
import { WhyBuyFromFarmers } from "@/components/home/WhyBuyFromFarmers";

// Home page: each section is its own small component,
// so this file stays short and easy to read.
export default function Home() {
  return (
    <>
      <Hero />
      <OpenBatches />
      <HowItWorks />
      <SeasonalCrops />
      <WhyBuyFromFarmers />
    </>
  );
}
