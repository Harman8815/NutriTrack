import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Droplets,
  Flame,
  Plus,
  Scale,
  Target,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { ProgressBar } from "@/components/ui/progress";

const DAILY_CALORIES = {
  consumed: 1680,
  target: 2200,
};

const MACROS = [
  { name: "Protein", consumed: 118, target: 150, unit: "g", color: "forest" as const },
  { name: "Carbohydrates", consumed: 185, target: 250, unit: "g", color: "sage" as const },
  { name: "Fat", consumed: 52, target: 70, unit: "g", color: "citrus" as const },
];

const MEAL_JOURNAL = [
  {
    type: "Breakfast",
    time: "08:15 AM",
    calories: 420,
    image: "/images/meal-breakfast.jpg",
    summary: "Steel-cut oatmeal with blueberries, blackberries & Greek yogurt",
    serving: "1 bowl (360g)",
  },
  {
    type: "Lunch",
    time: "12:45 PM",
    calories: 640,
    image: "/images/meal-lunch.jpg",
    summary: "Grilled herb chicken & tri-color quinoa salad with baby spinach",
    serving: "1 plate (450g)",
  },
  {
    type: "Dinner",
    time: "07:00 PM",
    calories: 460,
    image: "/images/meal-dinner.jpg",
    summary: "Baked wild salmon fillet with steamed broccolini & lemon",
    serving: "1 fillet (280g)",
  },
];

const WEEKLY_CALORIES = [
  { day: "Mon", calories: 2050, target: 2200 },
  { day: "Tue", calories: 2180, target: 2200 },
  { day: "Wed", calories: 1940, target: 2200 },
  { day: "Thu", calories: 2260, target: 2200 },
  { day: "Fri", calories: 2110, target: 2200 },
  { day: "Sat", calories: 1890, target: 2200 },
  { day: "Sun", calories: 1680, target: 2200 },
];

export default function DashboardPage() {
  const remaining = Math.max(0, DAILY_CALORIES.target - DAILY_CALORIES.consumed);
  const caloriePct = Math.min(
    100,
    Math.round((DAILY_CALORIES.consumed / DAILY_CALORIES.target) * 100)
  );
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Editorial Hero Section */}
      <section className="grid overflow-hidden rounded-2xl border border-[#E2DFD4] bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#777F77]">
              {todayLabel}
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-semibold leading-tight tracking-tight text-[#252B27] sm:text-4xl">
              Nourish your day with{" "}
              <span className="text-[#194C3B]">steady balance.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#777F77]">
              You&apos;ve logged{" "}
              <span className="tabular-nums font-semibold text-[#252B27]">
                {DAILY_CALORIES.consumed.toLocaleString()} kcal
              </span>{" "}
              so far today, leaving{" "}
              <span className="tabular-nums font-semibold text-[#194C3B]">
                {remaining.toLocaleString()} kcal
              </span>{" "}
              in your daily budget.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-2 rounded-lg bg-[#194C3B] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#123B2E]"
            >
              <Plus size={16} />
              Log a Meal
            </Link>
            <Link
              href="/foods"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2DFD4] bg-[#F6F4ED] px-4 py-2.5 text-sm font-medium text-[#252B27] transition-colors hover:bg-[#EAE7DC]"
            >
              Browse Foods
            </Link>
          </div>
        </div>

        <div className="relative min-h-[220px] bg-[#EAE7DC] lg:col-span-5">
          <img
            src="/images/hero-bowl.jpg"
            alt="Mediterranean grain bowl"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Contextual Alert */}
      <Alert variant="info" title="Hydration & Protein">
        You are 400 ml away from your 2.5 L water goal and 32 g from your
        daily protein target.
      </Alert>

      {/* Asymmetric Nutrition Overview + Varied Supporting Widgets */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Expressive Horizontal Nutrition Panel */}
        <div className="rounded-2xl border border-[#E2DFD4] bg-white p-6 lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-[#EAE7DC] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#252B27]">
                Daily Nutrition
              </h2>
              <p className="text-xs text-[#777F77]">
                Calorie budget &amp; macronutrient balance
              </p>
            </div>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#194C3B] hover:underline"
            >
              Full analytics <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#777F77]">
                Consumed
              </p>
              <p className="font-editorial tabular-nums mt-1 text-4xl font-semibold text-[#252B27]">
                {DAILY_CALORIES.consumed.toLocaleString()}
                <span className="ml-1.5 font-sans text-sm font-normal text-[#777F77]">
                  / {DAILY_CALORIES.target.toLocaleString()} kcal
                </span>
              </p>
            </div>
            <div className="rounded-lg bg-[#E9EEE5] px-3.5 py-2 text-right">
              <p className="text-[11px] font-medium text-[#194C3B]">Remaining</p>
              <p className="tabular-nums text-lg font-semibold text-[#194C3B]">
                {remaining.toLocaleString()} kcal
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={DAILY_CALORIES.consumed}
              max={DAILY_CALORIES.target}
              color="forest"
            />
            <p className="mt-1.5 text-right text-[11px] text-[#777F77]">
              {caloriePct}% of daily target
            </p>
          </div>

          <div className="mt-6 grid gap-5 border-t border-[#EAE7DC] pt-5 sm:grid-cols-3">
            {MACROS.map((macro) => {
              const pct = Math.round((macro.consumed / macro.target) * 100);
              return (
                <div key={macro.name} className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#777F77]">
                      {macro.name}
                    </span>
                    <span className="tabular-nums text-xs font-semibold text-[#252B27]">
                      {pct}%
                    </span>
                  </div>
                  <p className="tabular-nums text-lg font-semibold text-[#252B27]">
                    {macro.consumed}
                    <span className="text-xs font-normal text-[#777F77]">
                      {" "}
                      / {macro.target}
                      {macro.unit}
                    </span>
                  </p>
                  <ProgressBar
                    value={macro.consumed}
                    max={macro.target}
                    color={macro.color}
                    size="sm"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Varied Supporting Health Widgets */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E2DFD4] bg-[#E9EEE5]/60 p-5">
              <div className="flex items-center justify-between text-[#194C3B]">
                <span className="text-xs font-medium">Water Intake</span>
                <Droplets size={16} />
              </div>
              <p className="font-editorial tabular-nums mt-3 text-2xl font-semibold text-[#252B27]">
                2.1 <span className="font-sans text-xs font-normal text-[#777F77]">L</span>
              </p>
              <p className="mt-1 text-xs text-[#777F77]">Goal: 2.5 L</p>
              <div className="mt-3">
                <ProgressBar value={2.1} max={2.5} color="forest" size="sm" />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2DFD4] bg-white p-5">
              <div className="flex items-center justify-between text-[#777F77]">
                <span className="text-xs font-medium">Current Weight</span>
                <Scale size={16} />
              </div>
              <p className="font-editorial tabular-nums mt-3 text-2xl font-semibold text-[#252B27]">
                74.2 <span className="font-sans text-xs font-normal text-[#777F77]">kg</span>
              </p>
              <p className="mt-1 text-xs text-[#194C3B]">-0.4 kg this week</p>
              <Link
                href="/health"
                className="mt-3 inline-block text-xs font-medium text-[#194C3B] hover:underline"
              >
                Update →
              </Link>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-between rounded-2xl border border-[#E2DFD4] bg-white p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#777F77]">
                <Activity size={15} className="text-[#194C3B]" />
                Recent Activity
              </div>
              <p className="font-editorial tabular-nums text-2xl font-semibold text-[#252B27]">
                45 min <span className="font-sans text-xs font-normal text-[#777F77]">brisk walk</span>
              </p>
              <p className="text-xs text-[#777F77]">240 kcal burned today</p>
            </div>
            <Link
              href="/activity"
              className="rounded-lg border border-[#E2DFD4] bg-[#F6F4ED] px-3 py-1.5 text-xs font-medium text-[#252B27] hover:bg-[#EAE7DC]"
            >
              View
            </Link>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E2DFD4] bg-[#194C3B] p-5 text-white">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#A9B99E]">
                <Target size={15} />
                Health Goals
              </div>
              <p className="font-editorial text-xl font-semibold">
                3 of 4 weekly targets on track
              </p>
            </div>
            <Link
              href="/goals"
              className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25"
            >
              Goals
            </Link>
          </div>
        </div>
      </section>

      {/* Food-Journal Meal Diary & Weekly Trend */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Meal Diary */}
        <div className="rounded-2xl border border-[#E2DFD4] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#EAE7DC] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#252B27]">
                Today&apos;s Meal Diary
              </h2>
              <p className="text-xs text-[#777F77]">
                Chronological food journal with portions and calories
              </p>
            </div>
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-1 rounded-lg bg-[#F6F4ED] px-3 py-1.5 text-xs font-medium text-[#194C3B] hover:bg-[#EAE7DC]"
            >
              <Plus size={14} /> Add meal
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#EAE7DC]">
            {MEAL_JOURNAL.map((meal) => (
              <div
                key={meal.type}
                className="flex items-center gap-4 py-4 first:pt-2 last:pb-0"
              >
                <img
                  src={meal.image}
                  alt={meal.type}
                  className="h-16 w-16 shrink-0 rounded-xl border border-[#E2DFD4] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#252B27]">
                      {meal.type}
                    </h3>
                    <span className="tabular-nums text-sm font-semibold text-[#194C3B]">
                      {meal.calories} kcal
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#777F77]">
                    {meal.summary}
                  </p>
                  <p className="mt-1 text-[11px] text-[#777F77]">
                    {meal.time} · {meal.serving}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Calorie Trend */}
        <div className="rounded-2xl border border-[#E2DFD4] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#EAE7DC] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#252B27]">
                Weekly Trend
              </h2>
              <p className="text-xs text-[#777F77]">
                Daily intake vs. 2,200 kcal target
              </p>
            </div>
            <Flame size={16} className="text-[#194C3B]" />
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2.5">
            {WEEKLY_CALORIES.map((item) => {
              const heightPct = Math.min(
                100,
                Math.round((item.calories / 2400) * 100)
              );
              const overTarget = item.calories > item.target;

              return (
                <div
                  key={item.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="tabular-nums text-[10px] font-medium text-[#777F77]">
                    {item.calories}
                  </span>
                  <div className="flex h-36 w-full items-end rounded-md bg-[#F6F4ED] p-1">
                    <div
                      className={`w-full rounded-sm transition-all ${
                        overTarget ? "bg-[#C46A4A]" : "bg-[#194C3B]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#777F77]">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F6F4ED] px-4 py-2.5 text-xs text-[#777F77]">
            <span>7-day average</span>
            <span className="tabular-nums font-semibold text-[#252B27]">
              2,016 kcal / day
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
