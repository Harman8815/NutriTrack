import Link from "next/link";
import { ArrowRight, Leaf, Play, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4ED] p-3 text-[#252B27] sm:p-6 lg:p-8">
      {/* Main Framed Organic Container */}
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#E2DFD4] bg-white shadow-sm">
        {/* Deep Forest Green Hero Canvas */}
        <div className="relative bg-gradient-to-b from-[#123B2E] via-[#194C3B] to-[#144032] px-6 pb-16 pt-6 text-white sm:px-10 lg:px-14">
          {/* Top Navigation */}
          <header className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white">
                <Leaf size={18} />
              </div>
              <span className="font-editorial text-lg font-semibold tracking-tight">
                HealthTrack
              </span>
            </Link>

            <nav className="hidden items-center gap-8 text-xs font-medium text-white/80 md:flex">
              <Link href="/dashboard" className="transition-colors hover:text-white">
                Dashboard
              </Link>
              <Link href="/nutrition" className="transition-colors hover:text-white">
                Meal Log
              </Link>
              <Link href="/foods" className="transition-colors hover:text-white">
                Food Database
              </Link>
              <Link href="/analytics" className="transition-colors hover:text-white">
                Analytics
              </Link>
            </nav>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#123B2E]"
            >
              Open App
              <ArrowRight size={14} />
            </Link>
          </header>

          {/* Eyebrow */}
          <p className="mt-10 text-center text-[11px] font-medium uppercase tracking-[0.25em] text-[#D8C84A]">
            Conscious Organic Living
          </p>

          {/* Centerpiece Composition: Eat [Food] Better. */}
          <div className="relative mt-6 grid items-center gap-8 lg:grid-cols-12">
            {/* Left Side */}
            <div className="flex flex-col items-center space-y-6 lg:col-span-4 lg:items-start">
              <h1 className="font-editorial text-6xl font-semibold tracking-tight text-white sm:text-7xl">
                Eat
              </h1>
              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D8C84A]/20 text-[#D8C84A]">
                  <Sparkles size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">100% Whole</p>
                  <p className="text-[11px] text-white/70">Mindful Nutrition</p>
                </div>
              </div>
            </div>

            {/* Center Food Photography */}
            <div className="flex justify-center lg:col-span-4">
              <div className="relative h-64 w-64 overflow-hidden rounded-full border-4 border-white/15 bg-[#EAE7DC] shadow-2xl sm:h-80 sm:w-80">
                <img
                  src="/images/hero-bowl.jpg"
                  alt="Wholesome Mediterranean grain bowl"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Right Side */}
            <div className="flex flex-col items-center space-y-6 lg:col-span-4 lg:items-end">
              <span className="font-editorial text-6xl font-semibold tracking-tight text-[#D8C84A] sm:text-7xl">
                Better.
              </span>
              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div className="text-right">
                  <p className="text-xs font-semibold text-white">Daily Balance</p>
                  <p className="text-[11px] text-white/70">Macros &amp; Hydration</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white">
                  <Leaf size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Center CTA */}
          <div className="mt-10 flex flex-col items-center text-center">
            <p className="text-sm text-white/80">
              Discover a mindful way to track your daily nutrition.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#123B2E] shadow-md transition-transform hover:scale-[1.02]"
            >
              Get Started
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Bottom Sculpted White Footer Strip */}
        <div className="grid items-center gap-6 bg-white px-6 py-8 sm:px-10 md:grid-cols-3 lg:px-14">
          <div className="space-y-1">
            <p className="font-editorial text-lg font-semibold text-[#252B27]">
              HealthTrack helps people build healthier eating habits
            </p>
          </div>

          <div className="flex justify-start md:justify-center">
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#D8C84A] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#123B2E] transition-colors hover:bg-[#c8b83d]"
            >
              <Play size={13} fill="currentColor" />
              Log Today&apos;s Meal
            </Link>
          </div>

          <div className="flex items-center justify-between md:justify-end md:gap-6">
            <div>
              <p className="font-editorial tabular-nums text-3xl font-semibold text-[#194C3B]">
                365
              </p>
              <p className="text-xs text-[#777F77]">Days of balanced tracking</p>
            </div>
            <Link
              href="/foods"
              className="text-xs font-semibold uppercase tracking-wider text-[#194C3B] underline underline-offset-4 hover:text-[#123B2E]"
            >
              Explore Nutrition
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
