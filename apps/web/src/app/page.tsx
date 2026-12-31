import dynamic from "next/dynamic";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FooterSection } from "@/components/landing/FooterSection";

const QuickFeatures = dynamic(() =>
  import("@/components/landing/QuickFeatures").then((m) => m.QuickFeatures),
  { loading: () => <div className="h-48 animate-pulse rounded-2xl bg-section" /> },
);

const DashboardPreview = dynamic(() =>
  import("@/components/landing/DashboardPreview").then((m) => m.DashboardPreview),
  { loading: () => <div className="h-96 animate-pulse rounded-2xl bg-section" /> },
);

const FeaturesShowcase = dynamic(() =>
  import("@/components/landing/FeaturesShowcase").then((m) => m.FeaturesShowcase),
  { loading: () => <div className="h-96 animate-pulse rounded-2xl bg-section" /> },
);

const TestimonialsSection = dynamic(() =>
  import("@/components/landing/TestimonialsSection").then((m) => m.TestimonialsSection),
  { loading: () => <div className="h-64 animate-pulse rounded-2xl bg-section" /> },
);

const CtaBanner = dynamic(() =>
  import("@/components/landing/CtaBanner").then((m) => m.CtaBanner),
  { loading: () => <div className="h-48 animate-pulse rounded-2xl bg-section" /> },
);

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F8FF] via-[#F8FBFF] to-[#EEF5FF] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <main>
        <HeroSection />
        <QuickFeatures />
        <DashboardPreview />
        <FeaturesShowcase />
        <TestimonialsSection />
        <CtaBanner />
      </main>
      <FooterSection />
    </div>
  );
}
