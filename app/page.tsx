import React from "react";
import dynamic from "next/dynamic";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { MobileStickyDemoBar } from "@/components/landing/MobileStickyDemoBar";

const HowItWorks = dynamic(() =>
  import("@/components/landing/HowItWorks").then((mod) => mod.HowItWorks)
);
const FeatureGrid = dynamic(() =>
  import("@/components/landing/FeatureGrid").then((mod) => mod.FeatureGrid)
);
const FaqSection = dynamic(() =>
  import("@/components/landing/FaqSection").then((mod) => mod.FaqSection)
);
const LandingFooter = dynamic(() =>
  import("@/components/landing/LandingFooter").then((mod) => mod.LandingFooter)
);

export default function LandingPage() {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F8FAFC] relative">
      <LandingNavbar />
      <HeroSection />
      <HowItWorks />
      <FeatureGrid />
      <FaqSection />
      <LandingFooter />
      <MobileStickyDemoBar />
    </main>
  );
}
