import Link from "next/link";
import { ArrowRight, Leaf, Utensils, Activity, ChartNoAxesCombined } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4ED] text-[#252B27]">
      {/* Top Navigation */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#194C3B] text-white">
            <Leaf size={18} />
          </div>
          <span className="font-editorial text-lg font-semibold tracking-tight text-[#252B27]">
            HealthTrack
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-[#777F77] md:flex">
          <Link href="/dashboard" className="transition-colors hover:text-[#194C3B]">
            Dashboard
          </Link>
          <Link href="/foods" className="transition-colors hover:text-[#194C3B]">
            Food Database
          </Link>
          <Link href="/analytics" className="transition-colors hover:text-[#194C3B]">
            Analytics
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#252B27] transition-colors hover:bg-[#EAE7DC]"
          >
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#194C3B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#123B2E]"
          >
            Open App
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* Editorial Hero */}
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-8 sm:px-10 lg:pt-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#A9B99E]/50 bg-[#E9EEE5] px-3.5 py-1 text-xs font-medium text-[#194C3B]">
              Conscious Nutrition &amp; Daily Wellness
            </p>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-[#252B27] sm:text-5xl lg:text-6xl">
              Eat with intention.{" "}
              <span className="text-[#194C3B]">Live in balance.</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#777F77]">
              A calm, editorial nutrition journal designed for everyday clarity.
              Track meals, understand macronutrients, and build sustainable
              habits without visual clutter.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#194C3B] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#123B2E]"
              >
                Go to Dashboard
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/foods"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD4] bg-white px-5 py-3 text-sm font-medium text-[#252B27] transition-colors hover:bg-[#EAE7DC]"
              >
                Explore Food Database
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#E2DFD4] bg-[#EAE7DC] shadow-sm">
              <img
                src="/images/hero-bowl.jpg"
                alt="Wholesome Mediterranean grain bowl"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <section className="mt-20 grid gap-6 border-t border-[#E2DFD4] pt-12 md:grid-cols-3">
          <div className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E9EEE5] text-[#194C3B]">
              <Utensils size={18} />
            </div>
            <h2 className="font-editorial text-lg font-semibold text-[#252B27]">
              Editorial Meal Diary
            </h2>
            <p className="text-sm leading-relaxed text-[#777F77]">
              Log breakfast, lunch, dinner, and snacks in a clean chronological
              journal with clear calorie and macro totals.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E9EEE5] text-[#194C3B]">
              <ChartNoAxesCombined size={18} />
            </div>
            <h2 className="font-editorial text-lg font-semibold text-[#252B27]">
              Restrained Analytics
            </h2>
            <p className="text-sm leading-relaxed text-[#777F77]">
              Review weekly calorie trends and macronutrient balance against
              your daily targets at a glance.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E9EEE5] text-[#194C3B]">
              <Activity size={18} />
            </div>
            <h2 className="font-editorial text-lg font-semibold text-[#252B27]">
              Holistic Tracking
            </h2>
            <p className="text-sm leading-relaxed text-[#777F77]">
              Keep hydration, weight, activity, and personal health goals
              aligned in one calm workspace.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
