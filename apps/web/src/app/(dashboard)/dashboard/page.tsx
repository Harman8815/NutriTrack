"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Plus,
  Scale,
  Target,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Alert } from "@/components/ui/alert";
import { ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDailySummaryApi,
  getMealHistoryApi,
  seedDevelopmentDataApi,
} from "@/lib/api";

type Macro = {
  name: string;
  consumed: number | null;
  target: number | null;
  unit: string;
  color: "forest" | "sage" | "citrus";
};

const MACRO_CONFIG: Macro[] = [
  { name: "Protein", consumed: null, target: null, unit: "g", color: "forest" },
  {
    name: "Carbohydrates",
    consumed: null,
    target: null,
    unit: "g",
    color: "sage",
  },
  { name: "Fat", consumed: null, target: null, unit: "g", color: "citrus" },
];

export default function DashboardPage() {
  const [summary, setSummary] = useState<{
    consumed: number;
    target: number;
    remaining: number;
    caloriesPct: number;
    macros: Macro[];
    mealCount: number;
    bmi: {
      value: number;
      category: string;
      weight_kg: number;
    } | null;
  } | null>(null);
  const [todayMeals, setTodayMeals] = useState<
    Array<{
      type: string;
      time: string;
      calories: number;
      summary: string;
      serving: string;
    }>
  >([]);
  const [weekly, setWeekly] = useState<
    Array<{ day: string; calories: number; target: number }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");
  const [calendarDate, setCalendarDate] = useState(new Date());

  const todayISO = new Date().toISOString().slice(0, 10);

  const loadToday = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryData, mealsData] = await Promise.all([
        getDailySummaryApi(todayISO),
        getMealHistoryApi(todayISO),
      ]);

      const consumed = summaryData.consumed.calories ?? 0;
      const target = summaryData.targets?.daily_calories ?? 2200;
      const remaining = Math.max(0, target - consumed);
      const caloriesPct =
        target > 0 ? Math.round((consumed / target) * 100) : 0;

      const macros: Macro[] = MACRO_CONFIG.map((m) => {
        let consumedVal: number | null = null;
        let targetVal: number | null = null;
        if (m.name === "Protein") {
          consumedVal = summaryData.consumed.protein_g ?? null;
          targetVal = summaryData.targets?.protein_g ?? null;
        } else if (m.name === "Carbohydrates") {
          consumedVal = summaryData.consumed.carbs_g ?? null;
          targetVal = summaryData.targets?.carbs_g ?? null;
        } else if (m.name === "Fat") {
          consumedVal = summaryData.consumed.fat_g ?? null;
          targetVal = summaryData.targets?.fat_g ?? null;
        }
        return { ...m, consumed: consumedVal, target: targetVal };
      });

      setSummary({
        consumed,
        target,
        remaining,
        caloriesPct,
        macros,
        mealCount: summaryData.meal_count,
        bmi: summaryData.bmi
          ? {
              value: summaryData.bmi.value,
              category: summaryData.bmi.category,
              weight_kg: summaryData.bmi.weight_kg,
            }
          : null,
      });

      const meals = (mealsData.meals || []).map((meal: any) => {
        const items = meal.items || [];
        const summaryText = items
          .map((it: any) => it.food_name)
          .filter(Boolean)
          .join(", ");
        const serving = items.length
          ? items.length + " item" + (items.length > 1 ? "s" : "")
          : "";
        return {
          type:
            meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1),
          time: meal.recorded_time || "",
          calories:
            (meal.nutrition_totals && meal.nutrition_totals.calories) || 0,
          summary: summaryText || "No items",
          serving,
        };
      });
      setTodayMeals(meals);
    } catch (err: any) {
      setError(err.message || "Failed to load today's data.");
    } finally {
      setLoading(false);
    }
  }, [todayISO]);

  const loadWeekly = useCallback(async () => {
    try {
      const today = new Date();
      const days: string[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
      }
      const results = await Promise.all(
        days.map((date) => getDailySummaryApi(date)),
      );
      const weeklyData = results.map((data, idx) => ({
        day: days[idx].split("-").slice(1).join("/"),
        calories: data.consumed.calories ?? 0,
        target: data.targets?.daily_calories ?? 2200,
      }));
      setWeekly(weeklyData);
    } catch {
      // weekly trend is non-critical; leave empty
    }
  }, []);

  const generateDemoData = async () => {
    setSeeding(true);
    setError("");
    setSeedMessage("");
    try {
      const result = await seedDevelopmentDataApi();
      setSeedMessage(
        `${result.message} ${result.foods} foods are available in the catalog.`,
      );
      await Promise.all([loadToday(), loadWeekly()]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate development data.",
      );
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    loadToday();
    loadWeekly();
  }, [loadToday, loadWeekly]);

  if (loading) {
    return (
      <div className="space-y-8">
        <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="relative h-[340px] overflow-hidden rounded-2xl bg-[#F6F4ED] p-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="mt-4 h-24 w-full" />
            <Skeleton className="mt-4 h-4 w-48" />
          </div>
          <div className="flex h-[340px] flex-col rounded-2xl border border-[#E2DFD4] bg-[#F6F4ED] p-5">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="mt-4 h-40 w-full" />
          </div>
          <div className="flex h-[340px] flex-col rounded-2xl border border-[#E2DFD4] bg-card p-5">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="mt-4 h-40 w-full" />
          </div>
        </section>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-12">
        <Alert variant="destructive" title="Unable to load your dashboard">
          {error || "Dashboard data is not available right now."}
        </Alert>
        <button
          type="button"
          onClick={loadToday}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const remaining = summary.remaining;
  const caloriePct = summary.caloriesPct;
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const prevMonth = () => {
    setCalendarDate((d) => {
      const next = new Date(d);
      next.setMonth(next.getMonth() - 1);
      return next;
    });
  };

  const nextMonth = () => {
    setCalendarDate((d) => {
      const next = new Date(d);
      next.setMonth(next.getMonth() + 1);
      return next;
    });
  };

  const monthLabel = calendarDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDayOfMonth = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1,
  );
  const lastDate = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0,
  ).getDate();
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const totalCells = startOffset + lastDate;
  const weekCount = Math.ceil(totalCells / 7);
  const calendarDays = [];
  for (let i = 0; i < weekCount * 7; i++) {
    const day = i - startOffset + 1;
    calendarDays.push(day >= 1 && day <= lastDate ? day : null);
  }

  const today = new Date();

  const isToday = (d: number) =>
    d === today.getDate() &&
    calendarDate.getMonth() === today.getMonth() &&
    calendarDate.getFullYear() === today.getFullYear();

  return (
    <div className="space-y-8">
      {error && <Alert variant="destructive">{error}</Alert>}
      {seedMessage && <Alert variant="success">{seedMessage}</Alert>}
      {process.env.NODE_ENV === "development" && (
        <button
          type="button"
          onClick={generateDemoData}
          disabled={seeding}
          className="rounded-lg border border-[#194C3B] px-4 py-2 text-sm font-medium text-[#194C3B] transition-colors hover:bg-[#E9EEE5] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {seeding ? "Generating demo data…" : "Generate 365 days of demo data"}
        </button>
      )}

      {/* Editorial Hero Section */}
      <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* 1. Hero Card */}
        <div className="relative h-[340px] overflow-hidden rounded-2xl">
          <img
            src="/images/hero-bowl.jpg"
            alt="Mediterranean grain bowl"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-white/75">
                {todayLabel}
              </p>

              <h1 className="font-editorial mt-4 text-3xl font-semibold leading-tight text-white">
                Nourish your day with{" "}
                <span className="text-[#C5D9A8]">steady balance.</span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-white/80">
                You&apos;ve logged{" "}
                <span className="font-semibold text-white">
                  {summary.consumed.toLocaleString()} kcal
                </span>{" "}
                so far today, leaving{" "}
                <span className="font-semibold text-[#C5D9A8]">
                  {remaining.toLocaleString()} kcal
                </span>{" "}
                in your daily budget.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/nutrition"
                className="inline-flex items-center gap-2 rounded-lg bg-[#194C3B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#123B2E]"
              >
                <Plus size={16} />
                Log a Meal
              </Link>

              <Link
                href="/foods"
                className="rounded-lg border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20"
              >
                Browse Foods
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Calendar Card */}
        <div className="flex h-[340px] flex-col rounded-2xl border border-[#E2DFD4] bg-[#F6F4ED] p-5 overflow-hidden">
          <div className="flex items-center justify-between shrink-0">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#777F77]">
                Your schedule
              </p>
              <h2 className="font-editorial mt-2 text-2xl font-semibold text-[#252B27]">
                Calendar
              </h2>
            </div>

            <div className="flex gap-1 shrink-0">
              <button
                aria-label="Previous month"
                onClick={prevMonth}
                className="rounded-lg p-2 hover:bg-[#EAE7DC]"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next month"
                onClick={nextMonth}
                className="rounded-lg p-2 hover:bg-[#EAE7DC]"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="shrink-0">
            <span className="text-sm font-medium text-[#252B27]">
              {monthLabel}
            </span>
          </div>

          <div className="mt-2 flex-1 min-h-fit overflow-auto">
            <div className="grid grid-cols-7 gap-y-3 text-center text-xs">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
                <span key={i} className="font-medium text-[#999D94]">
                  {day}
                </span>
              ))}

              {calendarDays.map((day, i) => (
                <button
                  key={i}
                  className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs transition-colors ${
                    day === null
                      ? "invisible"
                      : isToday(day)
                        ? "bg-[#194C3B] font-semibold text-white"
                        : "text-[#454B43] hover:bg-[#E2DFD4]"
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Calorie Trends Card */}
        <div className="flex h-[340px] flex-col justify-center rounded-2xl border border-[#E2DFD4] bg-card p-5 overflow-hidden">
          <div className="flex items-start justify-between shrink-0">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#777F77]">
                Your progress
              </p>
              <h2 className="font-editorial mt-2 text-2xl font-semibold text-[#252B27]">
                Calorie trends
              </h2>
            </div>
            <div className="flex flex-row items-center justify-center gap-3 p-2">
              <div className="flex shrink-0 items-center justify-center gap-2">
                {["7D", "1M", "1Y"].map((period) => (
                  <button
                    key={period}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                      period === "7D"
                        ? "bg-[#194C3B] text-white"
                        : "bg-[#F6F4ED] text-[#777F77] hover:bg-[#EAE7DC]"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 shrink-0">
            <p className="text-3xl font-semibold tabular-nums text-[#252B27]">
              {summary.consumed.toLocaleString()}
              <span className="ml-1 text-sm font-normal text-[#777F77]">
                kcal
              </span>
            </p>
            <p className="mt-1 text-xs text-[#777F77]">Average daily intake</p>
          </div>

          <div className="mt-4 flex-1 min-h-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={
                  weekly.length
                    ? weekly
                    : [
                        {
                          day: "Today",
                          calories: summary.consumed,
                          target: summary.target,
                        },
                      ]
                }
                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="calorieFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#194C3B" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#194C3B" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  type="category"
                  tick={{ fontSize: 10, fill: "#999D94" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Area
                  type="monotone"
                  dataKey="calories"
                  fill="url(#calorieFill)"
                  stroke="#194C3B"
                  strokeWidth={2.5}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Contextual Alert */}
      <Alert variant="info" title="Hydration & Protein">
        You are 400 ml away from your 2.5 L water goal and 32 g from your daily
        protein target.
      </Alert>

      {/* Asymmetric Nutrition Overview + Varied Supporting Widgets */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Expressive Horizontal Nutrition Panel */}
        <div className="rounded-2xl border border-[#E2DFD4] bg-card p-6 lg:col-span-7">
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
                {summary.consumed.toLocaleString()}
                <span className="ml-1.5 font-sans text-sm font-normal text-[#777F77]">
                  / {summary.target.toLocaleString()} kcal
                </span>
              </p>
            </div>
            <div className="rounded-lg bg-[#E9EEE5] px-3.5 py-2 text-right">
              <p className="text-[11px] font-medium text-[#194C3B]">
                Remaining
              </p>
              <p className="tabular-nums text-lg font-semibold text-[#194C3B]">
                {remaining.toLocaleString()} kcal
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={summary.consumed}
              max={summary.target}
              color="forest"
            />
            <p className="mt-1.5 text-right text-[11px] text-[#777F77]">
              {caloriePct}% of daily target
            </p>
          </div>

          <div className="mt-6 grid gap-5 border-t border-[#EAE7DC] pt-5 sm:grid-cols-3">
            {summary.macros.map((macro) => {
              const consumed = macro.consumed ?? 0;
              const target = macro.target ?? 0;
              const pct =
                target > 0 ? Math.round((consumed / target) * 100) : 0;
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
                    {consumed}
                    <span className="text-xs font-normal text-[#777F77]">
                      {" "}
                      / {target}
                      {macro.unit}
                    </span>
                  </p>
                  <ProgressBar
                    value={consumed}
                    max={target}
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
                2.1{" "}
                <span className="font-sans text-xs font-normal text-[#777F77]">
                  L
                </span>
              </p>
              <p className="mt-1 text-xs text-[#777F77]">Goal: 2.5 L</p>
              <div className="mt-3">
                <ProgressBar value={2.1} max={2.5} color="forest" size="sm" />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2DFD4] bg-card p-5">
              <div className="flex items-center justify-between text-[#777F77]">
                <span className="text-xs font-medium">Current Weight</span>
                <Scale size={16} />
              </div>
              <p className="font-editorial tabular-nums mt-3 text-2xl font-semibold text-[#252B27]">
                {summary.bmi?.weight_kg ?? 74.2}{" "}
                <span className="font-sans text-xs font-normal text-[#777F77]">
                  kg
                </span>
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

          <div className="flex flex-1 items-center justify-between rounded-2xl border border-[#E2DFD4] bg-card p-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#777F77]">
                <Activity size={15} className="text-[#194C3B]" />
                Recent Activity
              </div>
              <p className="font-editorial tabular-nums text-2xl font-semibold text-[#252B27]">
                45 min{" "}
                <span className="font-sans text-xs font-normal text-[#777F77]">
                  brisk walk
                </span>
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
                {summary.mealCount} meals logged today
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
        <div className="rounded-2xl border border-[#E2DFD4] bg-card p-6 lg:col-span-7">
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
            {todayMeals.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-[#EDF2E8] text-[#315C43]">
                  <Flame size={28} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#193C2D]">
                  No meals logged today
                </h3>
                <p className="mt-2 max-w-xs text-sm text-gray-500">
                  Log your first meal to start tracking today&apos;s nutrition.
                </p>
                <Link
                  href="/nutrition"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[#D9DFD3] bg-card px-4 py-2 text-sm font-medium text-[#194B38] hover:bg-[#F0F4EC]"
                >
                  <Plus size={14} className="mr-1" />
                  Log first meal
                </Link>
              </div>
            ) : (
              todayMeals.map((meal) => (
                <div
                  key={meal.type + meal.time}
                  className="flex items-center gap-4 py-4 first:pt-2 last:pb-0"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F1E8] text-[#527054]">
                    <Flame size={16} />
                  </div>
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
              ))
            )}
          </div>
        </div>

        {/* Weekly Calorie Trend */}
        <div className="rounded-2xl border border-[#E2DFD4] bg-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#EAE7DC] pb-4">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#252B27]">
                Weekly Trend
              </h2>
              <p className="text-xs text-[#777F77]">Daily intake vs. target</p>
            </div>
            <Flame size={16} className="text-[#194C3B]" />
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2.5">
            {weekly.map((item) => {
              const maxCal = Math.max(
                ...weekly.map((w) => w.calories),
                summary.target,
              );
              const heightPct =
                maxCal > 0 ? Math.round((item.calories / maxCal) * 100) : 0;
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
              {weekly.length
                ? Math.round(
                    weekly.reduce((sum, w) => sum + w.calories, 0) /
                      weekly.length,
                  ).toLocaleString() + " kcal / day"
                : "--"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
