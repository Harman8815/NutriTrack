"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Flame,
  Scale,
  Droplets,
  Target,
  Utensils,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { CircularProgress } from "@/components/ui/progress";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getProfileApi,
  getGoalsApi,
  listMetricsApi,
  getDailySummaryApi,
  seedDevelopmentDataApi,
  type DailySummaryResponse,
} from "@/lib/api";
import { ContextPhoto } from "@/components/ui/ContextPhoto";

const TODAY = new Date().toISOString().slice(0, 10);

export default function DashboardPage() {
  const [today, setToday] = useState(TODAY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [weight, setWeight] = useState<number | null>(null);
  const [targetWeight, setTargetWeight] = useState<number | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [water, setWater] = useState(0);
  const [activity, setActivity] = useState(0);
  const [waterGoal, setWaterGoal] = useState(2500);
  const [activityGoal, setActivityGoal] = useState(60);
  const [goals, setGoals] = useState({
    calories: 2200,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [nutritionSummary, setNutritionSummary] =
    useState<DailySummaryResponse | null>(null);
  const [calorieTrend, setCalorieTrend] = useState<
    Array<{ day: string; calories: number | null }>
  >([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const dates = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(`${today}T12:00:00`);
        date.setDate(date.getDate() - (6 - index));
        return date.toISOString().slice(0, 10);
      });
      const [profile, g, waterRes, activityRes, summaries] = await Promise.all([
        getProfileApi(),
        getGoalsApi(),
        listMetricsApi({ type: "water", date: today, page_size: "100" }),
        listMetricsApi({ type: "activity", date: today, page_size: "100" }),
        Promise.all(
          dates.map((date) => getDailySummaryApi(date).catch(() => null)),
        ),
      ]);

      setWeight(profile.weight > 0 ? profile.weight : null);
      setTargetWeight(profile.targetWeight || null);
      setHeightCm(profile.height > 0 ? profile.height : null);
      setWater(
        waterRes.results.reduce((s, r) => s + r.value, 0),
      );
      setActivity(
        activityRes.results.reduce((s, r) => s + r.value, 0),
      );
      setWaterGoal(profile.waterGoal ?? 2500);
      setActivityGoal(profile.activityGoal ?? 60);
      setGoals(g);
      setNutritionSummary(summaries[6]);
      setCalorieTrend(
        summaries.map((summary, index) => ({
          day: new Date(`${dates[index]}T12:00:00`).toLocaleDateString("en-US", {
            weekday: "short",
          }),
          calories: summary?.consumed.calories ?? null,
        })),
      );
    } catch (err: any) {
      setError(err.message || "Failed to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSeed = async () => {
    setSeeding(true);
    setError("");
    try {
      await seedDevelopmentDataApi();
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to generate demo data.");
    } finally {
      setSeeding(false);
    }
  };

  const prevDay = () => {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    setToday(d.toISOString().slice(0, 10));
  };

  const nextDay = () => {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    if (d > new Date()) return;
    setToday(d.toISOString().slice(0, 10));
  };

  const formattedDate = new Date(today).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const bmi = useMemo(() => {
    if (!weight || !heightCm) return null;
    const h = heightCm / 100;
    return Number((weight / (h * h)).toFixed(1));
  }, [weight, heightCm]);

  const bmiLabel = useMemo(() => {
    if (!bmi) return "Add height in settings";
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy";
    if (bmi < 30) return "Overweight";
    return "Obese";
  }, [bmi]);

  const waterPct = Math.min(100, Math.round((water / waterGoal) * 100));
  const activityPct = Math.min(100, Math.round((activity / activityGoal) * 100));
  const caloriesConsumed = nutritionSummary?.consumed.calories ?? null;
  const calorieProgress = goals.calories > 0 && caloriesConsumed != null
    ? Math.min(100, Math.round((caloriesConsumed / goals.calories) * 100))
    : 0;

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}

      <div className="space-y-4">
      <section className="relative isolate min-h-[310px] overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:min-h-[280px] lg:min-h-[258px]">
        <ContextPhoto
          src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1600&auto=format&fit=crop&q=85"
          alt="A colorful, balanced meal with fresh vegetables"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[62%_52%]"
        />
        <div className="absolute inset-0 -z-[5] bg-gradient-to-r from-card via-card/90 to-card/5 sm:via-card/80" />
        <div className="relative z-10 flex min-h-[310px] flex-col justify-between p-5 sm:min-h-[280px] sm:p-7 lg:min-h-[258px] lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge className="flex items-center gap-1.5 rounded-full border border-brand-blue/10 bg-card/85 px-3 py-1.5 text-xs font-semibold text-brand-blue-dark shadow-sm backdrop-blur">
              <Activity size={14} />
              Your health, at a glance
            </Badge>
            <div className="flex items-center gap-1 rounded-lg border border-border/80 bg-card/85 p-1 shadow-sm backdrop-blur">
              <button
                type="button"
                onClick={prevDay}
                disabled={today >= TODAY}
                aria-label="Previous day"
                className="flex h-8 w-8 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-section hover:text-text-deep disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronLeft size={15} />
              </button>
              <Field
                label="Date"
                type="date"
                max={TODAY}
                value={today}
                onChange={(event) => setToday(event.target.value)}
                className="w-28 border-none bg-transparent px-1 py-0 text-xs font-medium text-text-deep focus:ring-0"
              />
              <button
                type="button"
                onClick={nextDay}
                disabled={today >= TODAY}
                aria-label="Next day"
                className="flex h-8 w-8 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-section hover:text-text-deep disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="max-w-[35rem] py-4">
            <h1 className="max-w-xl font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-text-deep sm:text-5xl">
              Eat well.<br />Live better.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-text-body">
              Track meals, monitor nutrition, and build healthier habits in one place.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link
                href="/nutrition"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-text-inverse shadow-sm transition-colors hover:bg-brand-blue-dark"
              >
                Log a meal <ArrowRight size={15} />
              </Link>
              <Link
                href="/foods"
                className="inline-flex h-10 items-center rounded-lg border border-border bg-card/90 px-4 text-sm font-semibold text-text-deep shadow-sm backdrop-blur transition-colors hover:bg-card"
              >
                Explore foods
              </Link>
              <Button
                onClick={handleSeed}
                loading={seeding}
                loadingText="Generating…"
                variant="ghost"
                className="h-10 gap-1.5 px-3 text-xs font-medium text-text-muted hover:text-brand-blue-dark"
              >
                <Sparkles size={14} />
                Demo data
              </Button>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Quick actions" className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[
          { label: "Log a meal", description: "Track what you eat", href: "/nutrition", icon: Utensils, color: "bg-brand-blue-soft text-brand-blue-dark" },
          { label: "Track activity", description: "Record your movement", href: "/activity", icon: Activity, color: "bg-chart-teal-soft text-chart-teal" },
          { label: "Update weight", description: "See your progress", href: "/health", icon: Scale, color: "bg-chart-purple-soft text-chart-purple" },
          { label: "Log water", description: "Stay hydrated", href: "/fitness", icon: Droplets, color: "bg-chart-cyan-soft text-chart-cyan" },
          { label: "Set a goal", description: "Choose your target", href: "/goals", icon: Target, color: "bg-chart-orange-soft text-chart-orange" },
        ].map(({ label, description, href, icon: Icon, color }) => (
          <Link
            key={label}
            href={href}
            className="group flex min-h-[72px] items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue-soft hover:shadow-md sm:px-4"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
              <Icon size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-text-deep">{label}</span>
              <span className="mt-0.5 block truncate text-[11px] text-text-muted">{description}</span>
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-section text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-white">
              <ArrowRight size={14} />
            </span>
          </Link>
        ))}
      </nav>

      <section className="grid gap-4 lg:grid-cols-12">
        <article className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="font-serif text-base">Nutrition overview</CardTitle>
              <CardDescription className="mt-1 text-xs">Today against your calorie goal</CardDescription>
            </div>
            <Link href="/nutrition" aria-label="Open meal log" className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-section hover:text-brand-blue">
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-4 flex items-center justify-center gap-3 sm:gap-4">
            <CircularProgress
              value={caloriesConsumed ?? 0}
              max={goals.calories || 2200}
              size={128}
              strokeWidth={11}
              label={caloriesConsumed == null ? "—" : caloriesConsumed.toLocaleString()}
              sublabel={goals.calories ? `/ ${goals.calories.toLocaleString()} kcal` : "calories"}
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-teal)"
              labelClassName="tabular-nums text-base font-semibold text-text-deep"
              sublabelClassName="text-[9px] text-text-muted"
            />
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: "Protein", value: nutritionSummary?.consumed.protein_g, goal: goals.protein, color: "var(--chart-teal)" },
              { label: "Carbs", value: nutritionSummary?.consumed.carbs_g, goal: goals.carbs, color: "var(--chart-cyan)" },
              { label: "Fat", value: nutritionSummary?.consumed.fat_g, goal: goals.fat, color: "var(--chart-orange)" },
            ].map((item) => {
              const progress = item.goal > 0 && item.value != null
                ? Math.min(100, (item.value / item.goal) * 100)
                : 0;
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-text-body">{item.label}</span>
                    <span className="tabular-nums text-text-muted">
                      {item.value == null ? "—" : `${Math.round(item.value)}g`}
                      {item.goal > 0 ? ` / ${item.goal}g` : ""}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-section">
                    <div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="font-serif text-base">Your progress</CardTitle>
              <CardDescription className="mt-1 text-xs">Daily calories over the last seven days</CardDescription>
            </div>
            <Link href="/analytics" className="text-xs font-semibold text-brand-blue hover:text-brand-blue-dark">View analytics</Link>
          </div>
          {calorieTrend.some((point) => point.calories != null) ? (
            <div className="mt-4 h-[210px]" role="img" aria-label="Calorie intake over the last seven days">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={calorieTrend} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboard-calories" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--brand-blue)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <RechartsTooltip
                    formatter={(value) => [`${Number(value ?? 0).toLocaleString()} kcal`, "Calories"]}
                    contentStyle={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)", borderRadius: 8, fontSize: 12 }}
                  />
                  {goals.calories > 0 && (
                    <ReferenceLine y={goals.calories} stroke="var(--chart-orange)" strokeDasharray="4 4" />
                  )}
                  <Area type="monotone" dataKey="calories" connectNulls stroke="var(--brand-blue)" strokeWidth={2.5} fill="url(#dashboard-calories)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[210px] items-center justify-center">
              <EmptyState icon={<Flame size={18} />} title="No nutrition trend yet" description="Log meals to see your weekly calorie pattern." />
            </div>
          )}
        </article>

        <article className="overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:col-span-4">
          <div className="relative h-32 overflow-hidden bg-brand-navy sm:h-36 lg:h-32">
            <ContextPhoto
              src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900&auto=format&fit=crop&q=80"
              alt="Fresh salad with vegetables and greens"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/75 to-transparent" />
            <p className="absolute bottom-3 left-4 text-xs font-semibold text-white">Health insights</p>
          </div>
          <div className="p-4 sm:p-5">
            <h2 className="font-serif text-base font-semibold text-text-deep">
              {nutritionSummary?.item_count
                ? `${nutritionSummary.item_count} ${nutritionSummary.item_count === 1 ? "food" : "foods"} logged today`
                : nutritionSummary ? "Your food log is ready" : "Your daily summary"}
            </h2>
            <p className="mt-1.5 min-h-10 text-xs leading-5 text-text-muted">
              {nutritionSummary
                ? nutritionSummary.meal_count
                  ? `${nutritionSummary.meal_count} ${nutritionSummary.meal_count === 1 ? "meal" : "meals"} recorded. Add another entry whenever you are ready.`
                  : "Add your first meal to see calories and nutrients appear here."
                : "Your nutrition summary could not be loaded for this date."}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-border-soft pt-3">
              <span className="text-[11px] text-text-muted">BMI</span>
              <span className="tabular-nums text-xs font-semibold text-text-deep">
                {bmi ? `${bmi.toFixed(1)} · ${bmiLabel}` : "Add height in settings"}
              </span>
            </div>
            {targetWeight != null && (
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px] text-text-muted">Target weight</span>
                <span className="tabular-nums text-xs font-semibold text-text-deep">
                  {targetWeight.toFixed(1)} kg
                </span>
              </div>
            )}
            <Link href="/nutrition" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:text-brand-blue-dark">
              Open meal log <ArrowRight size={14} />
            </Link>
          </div>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <article className="group relative isolate flex min-h-[190px] overflow-hidden rounded-xl border border-border bg-brand-navy shadow-sm lg:col-span-7">
          <ContextPhoto
            src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=1400&auto=format&fit=crop&q=85"
            alt="A person exercising outdoors in the morning"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 -z-[5] bg-gradient-to-r from-brand-navy/90 via-brand-navy/65 to-brand-navy/5" />
          <div className="relative z-10 flex w-full flex-col justify-center p-5 text-white sm:p-6 md:w-[70%]">
            <Badge className="mb-3 w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
              <Sparkles size={12} className="mr-1.5" />
              Your health journey
            </Badge>
            <h2 className="font-serif text-2xl font-semibold">Small steps. Big changes.</h2>
            <p className="mt-1.5 max-w-md text-xs leading-5 text-white/80">
              Today: {activity} min of activity and {water.toLocaleString()} ml of water logged.
            </p>
            <Link href="/health" className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg bg-card px-4 py-2 text-xs font-semibold text-brand-navy transition-colors hover:bg-brand-blue-soft">
              View your progress <ArrowRight size={14} />
            </Link>
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="font-serif text-base">Quick stats</CardTitle>
            <span className="text-[11px] text-text-muted" suppressHydrationWarning>{formattedDate}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 divide-x divide-y divide-border-soft sm:grid-cols-4 sm:divide-y-0">
            {[
              { label: "Calories", value: caloriesConsumed == null ? "—" : caloriesConsumed.toLocaleString(), unit: "kcal", icon: Flame, color: "text-chart-orange", href: "/nutrition" },
              { label: "Activity", value: String(activity), unit: "min", icon: Activity, color: "text-chart-teal", href: "/activity" },
              { label: "Water", value: (water / 1000).toFixed(1), unit: "L", icon: Droplets, color: "text-chart-cyan", href: "/fitness" },
              { label: "Weight", value: weight == null ? "—" : weight.toFixed(1), unit: "kg", icon: Scale, color: "text-brand-blue", href: "/health" },
            ].map(({ label, value, unit, icon: Icon, color, href }) => (
              <Link key={label} href={href} className="flex min-w-0 flex-col items-center px-2 py-3 text-center transition-colors hover:bg-section/70 first:pl-0 last:pr-0">
                <Icon size={17} className={color} />
                <p className="mt-2 whitespace-nowrap tabular-nums text-sm font-semibold text-text-deep sm:text-base">
                  {value}<span className="ml-1 text-[10px] font-medium text-text-muted">{unit}</span>
                </p>
                <span className="mt-0.5 text-[10px] text-text-muted">{label}</span>
              </Link>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-border-soft pt-3">
            <div className="flex items-center gap-2 text-xs">
              <Droplets size={14} className="text-chart-cyan" />
              <span className="text-text-muted">Water goal</span>
              <span className="tabular-nums font-semibold text-text-deep">{waterPct}%</span>
            </div>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-section">
              <div className="h-full rounded-full bg-chart-cyan transition-[width]" style={{ width: `${waterPct}%` }} />
            </div>
            <span className="tabular-nums text-[10px] text-text-muted">{(waterGoal / 1000).toFixed(1)} L</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Activity size={14} className="text-chart-teal" />
              <span className="text-text-muted">Activity goal</span>
              <span className="tabular-nums font-semibold text-text-deep">{activityPct}%</span>
            </div>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-section">
              <div className="h-full rounded-full bg-chart-teal transition-[width]" style={{ width: `${activityPct}%` }} />
            </div>
            <span className="tabular-nums text-[10px] text-text-muted">{activityGoal} min</span>
          </div>
          {goals.calories > 0 && caloriesConsumed != null && (
            <p className="mt-2 text-right text-[10px] text-text-muted">{calorieProgress}% of calorie target</p>
          )}
        </article>
      </section>

      
      </div>
    </PageContainer>
  );
}
