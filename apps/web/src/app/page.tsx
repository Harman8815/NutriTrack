import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Droplets,
  Heart,
  Leaf,
  Scale,
  Sprout,
  Target,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { CircularProgress, ProgressBar } from "@/components/ui/progress";
import { Reveal } from "@/components/ui/reveal";
import { ScrollBowlStory } from "@/components/landing/ScrollBowlStory";

const FEATURES = [
  {
    title: "Meal Logging",
    desc: "Track your daily meals with ease",
    icon: Utensils,
  },
  {
    title: "Nutrition Analytics",
    desc: "Visualize your progress",
    icon: BarChart3,
  },
  {
    title: "Food Database",
    desc: "Explore detailed nutrition info",
    icon: Sprout,
  },
  {
    title: "Activity Tracking",
    desc: "Record workouts & more",
    icon: Activity,
  },
  {
    title: "Health Goals",
    desc: "Set and achieve goals",
    icon: Target,
  },
  {
    title: "Wellness Insights",
    desc: "Build better habits",
    icon: Heart,
  },
];

const TODAY_MEALS = [
  {
    type: "Breakfast",
    time: "08:15 AM",
    desc: "Oats with berries (1 bowl)",
    calories: 320,
    image: "/images/meal-breakfast.jpg",
  },
  {
    type: "Lunch",
    time: "12:45 PM",
    desc: "Grilled chicken salad",
    calories: 540,
    image: "/images/meal-lunch.jpg",
  },
  {
    type: "Dinner",
    time: "07:30 PM",
    desc: "Baked salmon & broccolini",
    calories: 620,
    image: "/images/meal-dinner.jpg",
  },
];

const WHY_ITEMS = [
  {
    title: "Track Nutrition with Ease",
    desc: "Know what you eat and why it matters.",
    icon: Leaf,
  },
  {
    title: "Visualize Progress",
    desc: "See your journey in beautiful charts.",
    icon: TrendingUp,
  },
  {
    title: "Achieve Your Goals",
    desc: "Stay motivated with personal goals.",
    icon: Target,
  },
  {
    title: "Feel Your Best",
    desc: "Small changes. Big impact.",
    icon: CheckCircle2,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F4ED] text-[#252B27]">
      {/* Hero Wrapper with Top-Right Organic Green Accent */}
      <div className="relative overflow-hidden">
        {/* Organic Top-Right Forest Green Shape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 hidden h-[520px] w-[540px] rounded-bl-[220px] bg-gradient-to-br from-[#194C3B] to-[#123B2E] lg:block"
        />

        {/* Top Navigation */}
        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#194C3B] text-white">
              <Leaf size={17} />
            </div>
            <span className="font-editorial text-xl font-semibold tracking-tight text-[#252B27]">
              HealthTrack
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#777F77] md:flex">
            <Link
              href="/"
              className="border-b-2 border-[#194C3B] pb-0.5 text-[#252B27]"
            >
              Home
            </Link>
            <a
              href="#features"
              className="transition-colors hover:text-[#194C3B]"
            >
              Features
            </a>
            <a
              href="#nutrition"
              className="transition-colors hover:text-[#194C3B]"
            >
              Nutrition
            </a>
            <a href="#diary" className="transition-colors hover:text-[#194C3B]">
              Diary
            </a>
            <a href="#why" className="transition-colors hover:text-[#194C3B]">
              About
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-[#194C3B]/30 bg-[#194C3B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123B2E] lg:border-white/40 lg:bg-white/10 lg:backdrop-blur-sm lg:hover:bg-white lg:hover:text-[#123B2E]"
          >
            Open App
            <ArrowRight size={14} />
          </Link>
        </header>

        {/* Hero Content */}
        <section className="relative z-10 mx-auto max-w-7xl px-6 pb-14 pt-6 sm:px-10 lg:pb-20 lg:pt-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <h1 className="font-editorial text-5xl font-semibold leading-[1.05] tracking-tight text-[#252B27] sm:text-6xl">
                Eat Well.
                <br />
                Live <span className="text-[#4F7740]">Better.</span>
              </h1>

              <p className="max-w-md text-base leading-relaxed text-[#777F77]">
                Track your meals, monitor nutrition, and build healthier habits
                — all in one place.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-[#194C3B] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#123B2E]"
                >
                  Get Started
                  <ArrowRight size={15} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-full border border-[#252B27]/20 bg-white px-6 py-3 text-sm font-medium text-[#252B27] transition-colors hover:bg-[#EAE7DC]"
                >
                  Explore Features
                </a>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="flex -space-x-2">
                  {["A", "M", "S"].map((initial) => (
                    <span
                      key={initial}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F6F4ED] bg-[#A9B99E] text-[11px] font-semibold text-[#123B2E]"
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-medium text-[#777F77]">
                  Join 10k+ healthy eaters
                </span>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-6 lg:justify-end">
              <div className="relative h-72 w-72 overflow-hidden rounded-full border-[6px] border-white bg-[#EAE7DC] shadow-xl sm:h-96 sm:w-96">
                <img
                  src="/images/hero-bowl.jpg"
                  alt="Wholesome Mediterranean grain bowl"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Section 2: Your Nutrition at a Glance */}
      <section id="nutrition" className="mx-auto max-w-7xl px-6 py-6 sm:px-10">
        <Reveal>
          <div className="grid items-center gap-6 rounded-3xl border border-[#E2DFD4] bg-[#E9EEE5]/80 p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <h2 className="font-editorial text-2xl font-semibold leading-snug text-[#252B27]">
                Your Nutrition
                <br />
                at a Glance
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#777F77]">
                Stay on track with real-time insights and clear daily targets.
              </p>
            </div>

            <div className="flex flex-col items-center lg:col-span-3">
              <CircularProgress
                value={1680}
                max={2200}
                size={140}
                strokeWidth={11}
                label="1,680"
                sublabel="kcal"
              />
              <p className="mt-2 text-xs font-medium text-[#777F77]">
                of 2,200 kcal
              </p>
            </div>

            <div className="space-y-4 lg:col-span-3">
              {[
                {
                  name: "Protein",
                  val: 118,
                  max: 150,
                  color: "forest" as const,
                },
                { name: "Carbs", val: 185, max: 250, color: "amber" as const },
                { name: "Fat", val: 52, max: 70, color: "citrus" as const },
              ].map((macro) => (
                <div key={macro.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#252B27]">
                      {macro.name}
                    </span>
                    <span className="tabular-nums text-[#777F77]">
                      {macro.val} g / {macro.max} g
                    </span>
                  </div>
                  <ProgressBar
                    value={macro.val}
                    max={macro.max}
                    color={macro.color}
                    size="sm"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3 lg:col-span-3">
              <div className="flex items-center justify-between rounded-2xl border border-[#E2DFD4] bg-white p-4">
                <div>
                  <p className="text-xs font-medium text-[#777F77]">
                    Water Intake
                  </p>
                  <p className="font-editorial tabular-nums mt-0.5 text-xl font-semibold text-[#252B27]">
                    2.1 <span className="font-sans text-xs font-normal">L</span>
                  </p>
                  <p className="text-[11px] text-[#777F77]">of 2.5 L</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9EEE5] text-[#194C3B]">
                  <Droplets size={18} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E2DFD4] bg-white p-4">
                <div>
                  <p className="text-xs font-medium text-[#777F77]">
                    Current Weight
                  </p>
                  <p className="font-editorial tabular-nums mt-0.5 text-xl font-semibold text-[#252B27]">
                    74.2{" "}
                    <span className="font-sans text-xs font-normal">kg</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F4ED] text-[#194C3B]">
                  <Scale size={18} />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Pinned Scroll-Driven Meal Bowl Story */}
      <ScrollBowlStory />

      {/* Section 3: Powerful Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-14 sm:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777F77]">
              Powerful Features
            </p>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#252B27] sm:text-4xl">
              Everything You Need for a Healthier You
            </h2>
            <p className="text-sm leading-relaxed text-[#777F77]">
              From meal logging to nutrition analytics, HealthTrack makes
              healthy living simple.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-[#194C3B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#123B2E]"
            >
              Discover More
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-7">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="editorial-card rounded-2xl bg-white p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9EEE5] text-[#194C3B]">
                    <Icon size={17} />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#252B27]">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#777F77]">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Daily Food Diary */}
      <section id="diary" className="mx-auto max-w-7xl px-6 py-8 sm:px-10">
        <Reveal delayMs={100}>
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-3xl border border-[#E2DFD4] bg-[#EAE7DC] lg:col-span-4">
              <img
                src="/images/meal-breakfast.jpg"
                alt="Healthy breakfast bowl"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="space-y-4 lg:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777F77]">
                Meal Diary
              </p>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#252B27]">
                Your Daily Food Diary
              </h2>
              <p className="text-sm text-[#777F77]">
                Log your meals, track calories and see your nutrition breakdown.
              </p>
              <Link
                href="/nutrition"
                className="inline-flex items-center gap-2 rounded-full bg-[#194C3B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#123B2E]"
              >
                Log a Meal
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-3xl border border-[#E2DFD4] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[#EAE7DC] pb-3">
                <h3 className="text-sm font-semibold text-[#252B27]">
                  Today&apos;s Meals
                </h3>
                <Link
                  href="/nutrition"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#194C3B] hover:underline"
                >
                  View All <ArrowRight size={12} />
                </Link>
              </div>

              <div className="mt-3 divide-y divide-[#EAE7DC]">
                {TODAY_MEALS.map((meal) => (
                  <div
                    key={meal.type}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={meal.image}
                        alt={meal.type}
                        className="h-10 w-10 rounded-full border border-[#E2DFD4] object-cover"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#252B27]">
                          {meal.type}{" "}
                          <span className="font-normal text-[#777F77]">
                            · {meal.time}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#777F77]">
                          {meal.desc}
                        </p>
                      </div>
                    </div>
                    <span className="tabular-nums text-xs font-semibold text-[#194C3B]">
                      {meal.calories} kcal
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Section 5: Why Choose HealthTrack */}
      <section id="why" className="mx-auto max-w-7xl px-6 py-14 sm:px-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777F77]">
              Why Choose HealthTrack
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold leading-tight text-[#252B27]">
              A Smarter Way to Healthier Living
            </h2>
            <p className="mt-2 text-xs text-[#777F77]">
              Simple. Beautiful. Effective.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 lg:col-span-8">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="space-y-2 text-center sm:text-left"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#E9EEE5] text-[#194C3B] sm:mx-0">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-xs font-semibold text-[#252B27]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] leading-relaxed text-[#777F77]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-6 pb-12 sm:px-10">
        <Reveal delayMs={120}>
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#123B2E] to-[#194C3B] px-8 py-8 text-white sm:flex-row">
            <div>
              <h2 className="font-editorial text-2xl font-semibold sm:text-3xl">
                Ready to start your journey?
              </h2>
              <p className="mt-1 text-xs text-white/80">
                Join thousands of people living healthier with HealthTrack.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D8C84A] px-6 py-3 text-xs font-semibold text-[#123B2E] transition-colors hover:bg-[#c8b83d]"
            >
              Get Started Free
              <ArrowRight size={14} />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E2DFD4] bg-[#F6F4ED] px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-[#777F77] sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#194C3B] text-white">
              <Leaf size={12} />
            </div>
            <span className="font-editorial font-semibold text-[#252B27]">
              HealthTrack
            </span>
          </div>

          <div className="flex gap-6">
            <a href="#why" className="hover:text-[#194C3B]">
              About
            </a>
            <a href="#features" className="hover:text-[#194C3B]">
              Features
            </a>
            <Link href="/settings" className="hover:text-[#194C3B]">
              Privacy
            </Link>
            <Link href="/settings" className="hover:text-[#194C3B]">
              Terms
            </Link>
          </div>

          <p>
            © {new Date().getFullYear()} HealthTrack. Eat Well. Live Better.
          </p>
        </div>
      </footer>
    </div>
  );
}
