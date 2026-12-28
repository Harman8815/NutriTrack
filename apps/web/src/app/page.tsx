import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { QuickFeatures } from "@/components/landing/QuickFeatures";
import { DashboardPreview } from "@/components/landing/DashboardPreview";
import { FeaturesShowcase } from "@/components/landing/FeaturesShowcase";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { FooterSection } from "@/components/landing/FooterSection";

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
