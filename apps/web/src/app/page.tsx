import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Activity,
  BarChart3,
  CheckCircle2,
  Heart,
  Leaf,
  Scale,
  Sprout,
  Target,
  Utensils,
} from "lucide-react";
import { CircularProgress, ProgressBar } from "@/components/ui/progress";
import { Reveal } from "@/components/ui/reveal";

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
    icon: BarChart3,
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
    <div className="min-h-screen bg-background text-text-deep">
      {/* Hero Section — image-driven */}
      <section className="relative isolate overflow-hidden pt-10 pb-24 sm:pt-14 sm:pb-28 lg:pt-20 lg:pb-32 px-4 sm:px-6 lg:px-8">
        {/* Abstract background accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-brand-blue/10 blur-[120px] -z-10"
        />

        <header className="relative z-10 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-text-inverse">
              <Leaf size={16} />
            </div>
            <span className="font-serif text-lg font-semibold tracking-tight text-text-deep sm:text-xl">
              HealthTrack
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-text-muted md:flex">
            <Link href="/" className="text-text-deep hover:text-brand-blue-dark transition-colors">
              Home
            </Link>
            <Link href="#features" className="text-text-muted hover:text-text-deep transition-colors">
              Features
            </Link>
            <Link href="#diary" className="text-text-muted hover:text-text-deep transition-colors">
              Diary
            </Link>
            <Link href="#why" className="text-text-muted hover:text-text-deep transition-colors">
              About
            </Link>
          </nav>

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-brand-blue bg-brand-blue px-5 py-2.5 text-xs font-semibold text-text-inverse transition-colors hover:bg-brand-blue-dark"
          >
            Open App <ArrowRight size={14} />
          </Link>
        </header>

        <div
          className="relative z-10 grid items-center gap-10 px-4 sm:px-6 lg:px-8 lg:grid-cols-12 lg:gap-16"
        >
          <div className="space-y-6 lg:col-span-5">
            <Reveal delayMs={50}>
              <h1 className="font-serif mt-2 text-4xl font-semibold leading-[1.05] tracking-tight text-text-deep sm:text-5xl lg:text-6xl">
                Eat well.{" "}
                <br />
                Live better.
              </h1>
            </Reveal>
            <Reveal delayMs={100}>
              <p className="max-w-sm text-lg leading-relaxed text-text-body">
                Track your meals, monitor nutrition, and build healthier habits
                — all in one place.
              </p>
            </Reveal>
            <Reveal delayMs={150}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-3 text-sm font-medium text-text-inverse transition-colors hover:bg-brand-blue-dark"
                >
                  Get Started <ArrowRight size={15} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-text-deep transition-colors hover:bg-section"
                >
                  Explore Features
                </a>
              </div>
            </Reveal>
            <Reveal delayMs={200}>
              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-2">
                  {["A", "M", "S"].map((initial) => (
                    <span
                      key={initial}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-background bg-brand-blue-soft text-[11px] font-semibold text-brand-blue-dark"
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-medium text-text-muted">
                  Join 10k+ healthy eaters
                </span>
              </div>
            </Reveal>
          </div>

          <div className="relative lg:col-span-7 lg:justify-end">
            <Reveal delayMs={50} className="hidden lg:block">
              <div
                className="absolute -top-20 -right-20 h-[500px] w-[500px] rounded-full bg-chart-teal/10 blur-[100px] -z-10"
              />
            </Reveal>
            <div className="relative z-10 mx-auto max-w-[520px] aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-card shadow-lg sm:max-w-[600px] sm:aspect-[3/4] lg:max-w-none lg:h-[520px] lg:w-[520px] lg:aspect-square">
              <Image
                src="/images/hero-bowl.jpg"
                alt="Wholesome Mediterranean grain bowl"
                fill
                sizes="(max-width: 768px) 90vw, 520px"
                className="object-cover object-center transition-transform duration-700 hover:scale-105"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Your Nutrition at a Glance */}
      <section id="nutrition" className="px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 bg-section">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <div className="space-y-4">
                <p className="text-[11px] font-semibold text-text-muted tracking-tight uppercase">
                  Your Nutrition
                </p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                  At a Glance
                </h2>
                <p className="text-sm text-text-muted">
                  Stay on track with real-time insights and clear daily targets.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-3">
            <Reveal delayMs={80}>
              <div className="card-style rounded-xl p-5">
                <CircularProgress
                  value={1680}
                  max={2200}
                  size={132}
                  strokeWidth={12}
                  label="1,680"
                  sublabel="kcal of 2,200 goal"
                  trackColor="var(--bg-section)"
                  strokeColor="var(--chart-teal)"
                  labelClassName="text-xl font-semibold tracking-tight text-text-deep"
                  sublabelClassName="text-[11px] text-text-muted"
                />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delayMs={120}>
              <div className="grid gap-2">
                {[
                  { name: "Protein", val: 118, max: 150, color: "teal" },
                  { name: "Carbs", val: 185, max: 250, color: "cyan" },
                  { name: "Fat", val: 52, max: 70, color: "orange" },
                ].map((macro) => (
                  <div key={macro.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-text-body">
                        {macro.name}
                      </span>
                      <span className="tabular-nums text-text-muted">
                        {macro.val} g / {macro.max} g
                      </span>
                    </div>
                    <ProgressBar
                      value={macro.val}
                      max={macro.max}
                      color={macro.color as any}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 3: Powerful Features */}
      <section id="features" className="px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <div className="space-y-4">
                <p className="text-[11px] font-semibold text-text-muted tracking-tight uppercase">
                  Powerful Features
                </p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                  Everything You Need for a Healthier You
                </h2>
                <p className="text-sm text-text-muted">
                  From meal logging to nutrition analytics, HealthTrack makes
                  healthy living simple.
                </p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-text-deep transition-colors hover:bg-section"
                >
                  Discover More <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <Reveal delayMs={100}>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="rounded-xl border border-border bg-card p-5 transition-all hover:shadow-sm hover:border-brand-blue-soft"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                        <Icon size={16} />
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-text-deep">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-xs text-text-muted">
                        {feat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 4: Daily Food Diary */}
      <section id="diary" className="px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal delayMs={80}>
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <Image
                  src="/images/meal-breakfast.jpg"
                  alt="Healthy breakfast bowl"
                  fill
                  sizes="(max-width: 768px) 90vw, 300px"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-300" />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-3">
            <Reveal delayMs={120}>
              <div className="space-y-4">
                <p className="text-[11px] font-semibold text-text-muted tracking-tight uppercase">
                  Meal Diary
                </p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep">
                  Your Daily Food Diary
                </h2>
                <p className="text-sm text-text-muted">
                  Log your meals, track calories and see your nutrition breakdown.
                </p>
                <Link
                  href="/nutrition"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-text-deep transition-colors hover:bg-section"
                >
                  Log a Meal <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delayMs={160}>
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-border-soft pb-3 mb-4">
                  <h3 className="text-sm font-semibold text-text-deep">Today&apos;s Meals</h3>
                  <Link
                    href="/nutrition"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-blue hover:underline"
                  >
                    View All <ArrowRight size={12} />
                  </Link>
                </div>
                <div className="divide-y divide-border-soft">
                  {TODAY_MEALS.map((meal) => (
                    <div key={meal.type} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
                      <div className="flex items-center gap-3">
                        <Image
                          src={meal.image}
                          alt={meal.type}
                          width={36}
                          height={36}
                          className="rounded-full border border-border-soft object-cover"
                        />
                        <div>
                          <p className="text-xs font-semibold text-text-deep">
                            {meal.type}{" "}
                            <span className="font-normal text-text-muted">
                              · {meal.time}
                            </span>
                          </p>
                          <p className="text-[11px] text-text-muted">
                            {meal.desc}
                          </p>
                        </div>
                      </div>
                      <span className="tabular-nums text-xs font-semibold text-brand-blue-dark">
                        {meal.calories} kcal
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 5: Why Choose HealthTrack */}
      <section id="why" className="px-4 sm:px-6 lg:px-8 pt-16 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32 bg-section">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <div className="space-y-4">
                <p className="text-[11px] font-semibold text-text-muted tracking-tight uppercase">
                  Why Choose HealthTrack
                </p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep">
                  A Smarter Way to Healthier Living
                </h2>
                <p className="mt-2 text-sm text-text-muted">
                  Simple. Beautiful. Effective.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <Reveal delayMs={100}>
              <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
                {WHY_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="space-y-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                        <Icon size={17} />
                      </div>
                      <h3 className="text-sm font-semibold text-text-deep">
                        {item.title}
                      </h3>
                      <p className="text-[11px] leading-relaxed text-text-muted">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 6: Bottom CTA Banner */}
      <section className="px-4 sm:px-6 lg:px-8 pb-24 sm:pb-28 lg:pb-32">
        <Reveal delayMs={120}>
          <div className="relative overflow-hidden rounded-xl border border-brand-blue bg-brand-blue px-8 py-8 text-text-inverse sm:py-12 lg:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-white/10 blur-[60px]"
            />
            <div className="relative z-10 flex flex-col items-center justify-between gap-6 sm:flex-row">
              <div className="text-center sm:text-left">
                <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
                  Ready to start your journey?
                </h2>
                <p className="mt-1 text-xs text-text-inverse/80 sm:text-sm">
                  Join thousands of people living healthier with HealthTrack.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white bg-white px-5 py-2.5 text-xs font-semibold text-brand-blue-dark transition-colors hover:bg-brand-blue-dark hover:text-white"
              >
                Get Started Free <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
