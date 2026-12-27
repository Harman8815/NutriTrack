"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Scale,
  Droplets,
  Target,
  Utensils,
  ArrowRight,
} from "lucide-react";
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
} from "@/lib/api";
import { Reveal } from "@/components/ui/reveal";
import { ContextPhoto } from "@/components/ui/ContextPhoto";

const TODAY = new Date().toISOString().slice(0, 10);

interface MetricSummary {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  bg: string;
  href: string;
}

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
  const [goals, setGoals] = useState<{ calories: number }>({ calories: 2200 });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profile, g, waterRes, activityRes, dietRes] = await Promise.all([
        getProfileApi(),
        getGoalsApi(),
        listMetricsApi({ type: "water", date: today, page_size: "100" }),
        listMetricsApi({ type: "activity", date: today, page_size: "100" }),
        getDailySummaryApi(today).catch(() => null),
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

  const metrics: MetricSummary[] = [
    {
      label: "Weight",
      value: weight ? weight.toFixed(1) : "—",
      sub: "kg",
      icon: Scale,
      color: "chart-teal",
      bg: "chart-teal-soft",
      href: "/health",
    },
    {
      label: "Water",
      value: `${Math.round(water / 1000)} L`,
      sub: `of ${waterGoal / 1000} L goal`,
      icon: Droplets,
      color: "chart-cyan",
      bg: "chart-cyan-soft",
      href: "/fitness",
    },
    {
      label: "Activity",
      value: `${activity} min`,
      sub: `of ${activityGoal} min goal`,
      icon: Activity,
      color: "chart-purple",
      bg: "chart-purple-soft",
      href: "/activity",
    },
    {
      label: "BMI",
      value: bmi ? bmi.toFixed(1) : "—",
      sub: bmiLabel,
      icon: Target,
      color: "chart-orange",
      bg: "chart-orange-soft",
      href: "/profile",
    },
  ];

  const dietSummary = useMemo(() => {
    if (!goals?.calories) return null;
    return {
      label: "Calories",
      value: goals.calories.toLocaleString(),
      sub: "daily target",
      icon: Flame,
      color: "chart-orange",
      bg: "chart-orange-soft",
      href: "/goals",
    };
  }, [goals]);

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-14 w-32" />
          <Skeleton className="h-14 w-32" />
          <Skeleton className="h-14 w-32" />
          <Skeleton className="h-14 w-32" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      actions={
        // Temporary demo-data generator — remove before production.
        <Button
          onClick={handleSeed}
          loading={seeding}
          loadingText="Generating…"
          className="rounded-xl bg-brand-blue px-4 py-2 text-sm font-semibold text-text-inverse hover:bg-brand-blue-dark disabled:opacity-60"
        >
          Generate demo data
        </Button>
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}

      {/* Hero — date + greeting */}
      <div className="relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
        <ContextPhoto
          src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1000&auto=format&fit=crop&q=80"
          alt="A quiet morning outdoors"
          className="absolute inset-y-0 right-0 z-0 h-full w-[42%] object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-[56%] bg-gradient-to-r from-card via-card/70 to-transparent" />
        <div
          className="pointer-events-none absolute -right-4 -top-4 z-[2] h-32 w-32 rounded-full bg-brand-blue/10 blur-[60px]"
        />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
              Good Morning
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-text-deep">
              Welcome back
            </h1>
            <p className="mt-1 text-xs text-text-muted" suppressHydrationWarning>
              {formattedDate} · {new Date(today).toLocaleDateString("en-US", {
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevDay}
              disabled={today >= TODAY}
              aria-label="Previous day"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-input text-text-deep transition-colors hover:bg-section disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft size={14} />
            </button>
            <Field
              label="Date"
              type="date"
              max={TODAY}
              value={today}
              onChange={(e) => setToday(e.target.value)}
              className="w-24 border-none px-0 py-0 text-sm text-text-deep focus:ring-0"
            />
            <button
              type="button"
              onClick={nextDay}
              disabled={today >= TODAY}
              aria-label="Next day"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-input text-text-deep transition-colors hover:bg-section disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Key metrics strip — full width */}
      <div className="grid gap-3 mb-6 md:grid-cols-4">
        {[dietSummary, ...metrics].filter((m): m is MetricSummary => m !== null).map((m) => (
          <div
            key={m.label}
            className={`rounded-xl border border-border bg-card p-4 shadow-sm ${m.bg}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-text-muted">
                {m.label}
              </span>
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${m.color}-soft ${m.color}`}
              >
                <m.icon size={14} />
              </div>
            </div>
            <p className="tabular-nums text-3xl font-bold tracking-tight text-text-deep">
              {m.value}
              <span className="ml-1 text-xs font-medium text-text-muted">
                {m.label === "Weight" ? "kg" : m.label === "BMI" ? "" : ""}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-text-muted">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Row: two panels side by side */}
      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        {/* BMI panel */}
        <div className="lg:col-span-1 rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col min-h-[160px]">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <Scale size={15} className="text-chart-teal" />
            <span className="text-xs font-medium">Body Mass Index</span>
          </div>
          <div className="relative h-24 flex-1 flex items-end justify-center overflow-hidden rounded-lg border border-border-soft bg-section mb-3">
            <div className="flex h-full items-end justify-center space-x-1">
              {[16, 18.5, 25, 30, 35, 40].map((bp) => (
                <div key={bp} className={`w-[1px] bg-border-soft ${bmi && bp < bmi ? "bg-chart-teal" : ""}`} />
              ))}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="tabular-nums text-lg font-semibold text-text-deep">
              {bmi ? bmi.toFixed(1) : "—"}
            </span>
            <span className="text-[11px] font-medium">
              {bmi ? bmiLabel : "Add height"}
            </span>
          </div>
        </div>

        {/* Water radial */}
        <div className="lg:col-span-1 rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col min-h-[160px]">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <Droplets size={15} className="text-chart-cyan" />
            <span className="text-xs font-medium">Water Today</span>
          </div>
          <div className="flex-1 flex items-center justify-center relative">
            <CircularProgress
              value={water}
              max={waterGoal}
              size={110}
              strokeWidth={10}
              label={Math.round(waterPct) + "%"}
              sublabel="of goal"
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-cyan)"
              labelClassName="text-sm font-semibold tracking-tight text-text-deep"
              sublabelClassName="text-[10px] text-text-muted"
            />
          </div>
        </div>

        {/* Activity radial */}
        <div className="lg:col-span-1 rounded-xl border border-border bg-card p-5 shadow-sm flex flex-col min-h-[160px]">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <Activity size={15} className="text-chart-purple" />
            <span className="text-xs font-medium">Activity Today</span>
          </div>
          <div className="flex-1 flex items-center justify-center relative">
            <CircularProgress
              value={activity}
              max={activityGoal}
              size={110}
              strokeWidth={10}
              label={Math.round(activityPct) + "%"}
              sublabel="of goal"
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-purple)"
              labelClassName="text-sm font-semibold tracking-tight text-text-deep"
              sublabelClassName="text-[10px] text-text-muted"
            />
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-3 mb-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Log Weight", href: "/health", icon: Scale },
          { label: "Log Water", href: "/fitness", icon: Droplets },
          { label: "Log Activity", href: "/activity", icon: Activity },
          { label: "Log Meal", href: "/nutrition", icon: Utensils },
          { label: "Update Goals", href: "/goals", icon: Target },
          { label: "Profile", href: "/profile", icon: CalendarDays },
        ].map((item) => {
          const Icon = item.icon;
          if (item.label === "Log Meal") {
            return (
              <Link
                key={item.label}
                href={item.href}
                className="group relative isolate flex min-h-36 items-end overflow-hidden rounded-xl border border-border bg-brand-navy p-4 shadow-sm transition-shadow hover:shadow-md sm:col-span-2"
              >
                <ContextPhoto
                  src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000&auto=format&fit=crop&q=80"
                  alt="A colorful plate of fresh ingredients"
                  className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 -z-[5] bg-gradient-to-r from-brand-navy/90 via-brand-navy/55 to-transparent" />
                <div className="flex items-center gap-3 text-white">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
                    <Icon size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">Log a meal</span>
                    <span className="mt-0.5 block text-xs text-white/75">Capture what is on your plate today</span>
                  </span>
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-xl border border-border bg-card p-4 flex flex-col items-center justify-center gap-3 transition-all hover:shadow-sm hover:border-brand-blue-soft"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                <Icon size={17} />
              </div>
              <span className="text-xs font-medium text-text-deep">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Empty prompt if nothing logged */}
      {weight == null && water === 0 && activity === 0 && !goals?.calories && (
        <div className="mt-8 flex flex-col items-center justify-center py-12 rounded-xl border border-dashed border-border bg-section">
          <EmptyState
            icon={<Scale size={24} />}
            title="Get Started with Your First Entry"
            description="Log your weight, water, activity or meals to see your dashboard come alive."
            action={
              <Button onClick={() => {}} className="w-full">
                Log Weight <ArrowRight size={14} className="ml-1.5" />
              </Button>
            }
          />
        </div>
      )}
    </PageContainer>
  );
}
