"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Apple,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Droplet,
  Flame,
  HeartPulse,
  House,
  Lightbulb,
  Mail,
  Pencil,
  Scale,
  Salad,
  Target,
  UserRound,
  Utensils,
  PersonStanding,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getCurrentUserApi,
  getGoalsApi,
  getProfileApi,
  listMealsApi,
  listMetricsApi,
  type BackendMealRecord,
  type HealthMetricEntry,
} from "@/lib/api";
import type { NutritionGoals, User, UserProfile } from "@/types";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";

type ProfileTab =
  | "overview"
  | "personal"
  | "metrics"
  | "goals"
  | "diet";
type ChartPeriod = "7D" | "1M" | "1Y";

interface ProfileData {
  user: User;
  profile: UserProfile;
  goals: NutritionGoals;
  meals: BackendMealRecord[];
  weights: HealthMetricEntry[];
  waters: HealthMetricEntry[];
  activities: HealthMetricEntry[];
}

const PROFILE_TABS: Array<{
  id: ProfileTab;
  label: string;
  icon: LucideComponent;
}> = [
  { id: "overview", label: "Overview", icon: House },
  { id: "personal", label: "Personal Information", icon: UserRound },
  { id: "metrics", label: "Body Metrics", icon: PersonStanding },
  { id: "goals", label: "Health Goals", icon: Target },
  { id: "diet", label: "Dietary Preferences", icon: Apple },
];

const PERIOD_DAYS: Record<ChartPeriod, number> = {
  "7D": 7,
  "1M": 30,
  "1Y": 365,
};

type LucideComponent = React.ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
}>;

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateLabel(date: string, options?: Intl.DateTimeFormatOptions): string {
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`)
    : new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(
    "en-US",
    options ?? {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  );
}

function weightInKilograms(metric: HealthMetricEntry): number | null {
  const unit = metric.unit.trim().toLowerCase();
  if (unit === "kg" || unit === "kilogram" || unit === "kilograms") {
    return metric.value;
  }
  if (unit === "lb" || unit === "lbs" || unit === "pound" || unit === "pounds") {
    return metric.value * 0.45359237;
  }
  return null;
}

function waterInMilliliters(metric: HealthMetricEntry): number | null {
  const unit = metric.unit.trim().toLowerCase();
  if (unit === "ml" || unit === "milliliter" || unit === "milliliters") {
    return metric.value;
  }
  if (unit === "l" || unit === "liter" || unit === "liters") {
    return metric.value * 1000;
  }
  return null;
}

function formatRelativeTime(timestamp: string, date: string): string {
  const parsed = new Date(timestamp);
  if (!Number.isNaN(parsed.getTime())) {
    const minutes = Math.max(
      0,
      Math.floor((Date.now() - parsed.getTime()) / 60_000),
    );
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
  }
  const days = Math.floor(
    (new Date(`${localDateString(new Date())}T00:00:00`).getTime() -
      new Date(`${date}T00:00:00`).getTime()) /
      86_400_000,
  );
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default function ProfilePage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [period, setPeriod] = useState<ChartPeriod>("7D");

  const loadData = useCallback(async () => {
    try {
      const today = localDateString(new Date());
      const [user, profile, goals, meals, firstWeights, waters, activities] =
        await Promise.all([
          getCurrentUserApi(),
          getProfileApi(),
          getGoalsApi(),
          listMealsApi({ page_size: "5" }),
          listMetricsApi({ type: "weight", page_size: "100" }),
          listMetricsApi({ type: "water", date: today, page_size: "100" }),
          listMetricsApi({ type: "activity", page_size: "5" }),
        ]);

      const pageCount = Math.min(12, Math.ceil(firstWeights.count / 100));
      const weightPages =
        pageCount > 1
          ? await Promise.all(
              Array.from({ length: pageCount - 1 }, (_, index) =>
                listMetricsApi({
                  type: "weight",
                  page: String(index + 2),
                  page_size: "100",
                }),
              ),
            )
          : [];

      setData({
        user,
        profile,
        goals,
        meals: meals.results,
        weights: [...firstWeights.results, ...weightPages.flatMap((p) => p.results)],
        waters: waters.results,
        activities: activities.results,
      });
      setError("");
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load your profile.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadData().catch(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const completion = useMemo(() => {
    if (!data) return 0;
    const completedFields = [
      Boolean(data.user.name.trim()),
      Boolean(data.user.email.trim()),
      data.profile.height > 0,
      data.profile.weight > 0,
      data.profile.age > 0,
      Boolean(data.profile.activityLevel),
    ].filter(Boolean).length;
    return Math.round((completedFields / 6) * 100);
  }, [data]);

  const initials = useMemo(() => {
    if (!data) return "?";
    return (
      data.user.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || data.user.email.slice(0, 1).toUpperCase()
    );
  }, [data]);

  const firstName = useMemo(() => {
    if (!data) return "there";
    return data.user.name.trim().split(/\s+/)[0] || "there";
  }, [data]);

  const joinedDate = useMemo(() => {
    if (!data?.user.createdAt) return "Member";
    return dateLabel(data.user.createdAt, { month: "short", year: "numeric" });
  }, [data]);

  const latest = useMemo(() => {
    if (!data) return null;
    const latestWeight = data.weights[0];
    const today = localDateString(new Date());
    const todayWater = data.waters
      .filter((m) => m.date === today)
      .reduce((t, m) => t + (waterInMilliliters(m) ?? 0), 0);
    return { latestWeight, todayWater };
  }, [data]);

  const bmi = useMemo(() => {
    if (!data || !latest?.latestWeight?.value || !data.profile.height) return null;
    const h = data.profile.height / 100;
    const w = latest.latestWeight.value;
    return Number((w / (h * h)).toFixed(1));
  }, [data, latest]);

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-1/2" />
          <Skeleton className="h-64 w-1/2" />
        </div>
      </PageContainer>
    );
  }

  if (error || !data) {
    return (
      <PageContainer>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <HeartPulse size={28} className="mx-auto text-text-muted" />
          <h1 className="mt-3 text-lg font-semibold text-text-deep">
            Unable to load your profile
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {error || "Profile information is not available right now."}
          </p>
          <Button type="button" onClick={loadData} className="mt-5">
            Try again
          </Button>
        </div>
      </PageContainer>
    );
  }

  const profile = data.profile;
  const user = data.user;

  return (
    <PageContainer>
      {/* Hero — profile header with avatar */}
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-30"
            style={{ backgroundImage: "url('/images/profile-person.svg')" }}
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-start gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-brand-blue text-2xl font-semibold text-white shadow-sm sm:h-[92px] sm:w-[92px]">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={`${user.name}'s profile`}
                    width={92}
                    height={92}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                  {user.name}
                </h1>
                <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-sm text-text-muted">
                  <Mail size={14} className="shrink-0" />
                  <span className="truncate">{user.email}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue-soft px-2.5 py-1 text-[11px] font-semibold text-brand-blue-dark">
                    <span className="h-1.5 w-1.5 rounded-full bg-chart-teal" />
                    Profile Active
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-muted">
                    <CalendarDays size={13} />
                    Joined {joinedDate}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 min-w-0 lg:mt-0">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-text-muted">
                  Profile Completion
                </p>
                <span className="text-sm font-bold tabular-nums text-text-deep">
                  {completion}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-border-soft" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion} aria-label="Profile completion">
                <div className="h-full rounded-full bg-brand-blue transition-all duration-500" style={{ width: `${completion}%` }} />
              </div>
              <p className="mt-2 text-xs leading-5 text-text-muted">
                {completion === 100 ? "Your profile is complete." : `Add your missing health details to complete your profile, ${firstName}.`}
              </p>
            </div>

            <div className="relative z-10 mt-4 flex items-center justify-between gap-3 lg:mt-0">
              <Link
                href="/settings"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-blue-dark"
              >
                <Pencil size={14} className="mr-1" />
                Edit Profile
              </Link>
              <Image
                src="/images/profile-person.svg"
                alt=""
                width={190}
                height={150}
                priority
                className="hidden h-[145px] w-[180px] object-contain lg:block"
              />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Tabs */}
      <Reveal delayMs={80}>
        <nav
          aria-label="Profile sections"
          role="tablist"
          className="flex w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card/80 backdrop-blur p-1.5 shadow-sm"
        >
          {PROFILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`profile-tabpanel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors sm:flex-1 sm:px-4 sm:text-sm ${
                  selected
                    ? "bg-brand-blue text-white shadow-sm"
                    : "text-text-muted hover:bg-section hover:text-text-deep"
                }`}
              >
                <Icon size={16} strokeWidth={2} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </Reveal>

      {/* Tab panels */}
      <div className="space-y-4">
        {activeTab === "overview" ? (
          <div
            id="profile-tabpanel-overview"
            role="tabpanel"
            aria-labelledby="profile-tab-overview"
            tabIndex={0}
            className="outline-none"
          >
            <OverviewSection
              data={data}
              period={period}
              onPeriodChange={setPeriod}
              bmi={bmi}
            />
          </div>
        ) : (
          <div
            id={`profile-tabpanel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`profile-tab-${activeTab}`}
            tabIndex={0}
            className="space-y-4 outline-none"
          >
            <SelectedProfileTab
              tab={activeTab}
              data={data}
              period={period}
              onPeriodChange={setPeriod}
            />
            <div className="grid gap-4 lg:grid-cols-3">
              <RecentActivity data={data} />
              <HealthTip />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-center">
        <Badge variant="secondary">{countEntries(data)} entries logged</Badge>
      </div>
    </PageContainer>
  );
}

function OverviewSection({
  data,
  period,
  onPeriodChange,
  bmi,
}: {
  data: ProfileData;
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
  bmi: number | null;
}) {
  const today = localDateString(new Date());
  const todayWater = data.waters
    .filter((m) => m.date === today)
    .reduce((t, m) => t + (waterInMilliliters(m) ?? 0), 0);
  const latestWeight = data.weights[0];
  const weightValue = latestWeight
    ? `${latestWeight.value} ${latestWeight.unit}`
    : data.profile.weight > 0
      ? `${data.profile.weight} kg`
      : "Not set";
  const ageValue = data.profile.age > 0 ? String(data.profile.age) : "Not set";
  const heightValue =
    data.profile.height > 0 ? `${data.profile.height} cm` : "Not set";

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6">
        <div className="flex items-center gap-3 mb-5">
          <Activity size={18} className="text-brand-blue" />
          <div>
            <CardTitle className="text-sm">Your Health Overview</CardTitle>
            <CardDescription className="text-[11px]">
              A quick snapshot of your health journey.
            </CardDescription>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Height", value: heightValue },
            { label: "Weight", value: weightValue },
            { label: "Age", value: ageValue },
            { label: "BMI", value: bmi ? bmi.toFixed(1) : "—" },
          ].map((m) => (
            <div key={m.label} className="rounded-lg border border-border-soft bg-section p-3">
              <p className="text-[11px] font-medium text-text-muted">
                {m.label}
              </p>
              <p className="mt-1 tabular-nums text-sm font-semibold text-text-deep">
                {m.value}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-lg border border-border-soft bg-section p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <Flame size={17} className="text-chart-orange" />
            <h3 className="text-sm font-semibold text-text-deep">
              Nutrition Targets
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-lg border border-border-soft bg-card p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-chart-orange-soft text-chart-orange">
                <Flame size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-text-muted">Daily Calories</p>
                <p className="tabular-nums text-sm font-semibold text-text-deep truncate">
                  {data.goals.calories > 0 ? Math.round(data.goals.calories).toLocaleString() : "Not set"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-border-soft bg-card p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-chart-cyan-soft text-chart-cyan">
                <Droplet size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-text-muted">Water Today</p>
                <p className="tabular-nums text-sm font-semibold text-text-deep truncate">
                  {todayWater >= 1000 ? `${(todayWater / 1000).toFixed(1)} L` : todayWater > 0 ? `${Math.round(todayWater)} ml` : "No logs"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <YourProgress
        weights={data.weights}
        period={period}
        onPeriodChange={onPeriodChange}
      />
    </div>
  );
}

function YourProgress({
  weights,
  period,
  onPeriodChange,
}: {
  weights: HealthMetricEntry[];
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
}) {
  const chartData = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (PERIOD_DAYS[period] - 1));
    const latestByDay = new Map<string, number>();
    for (const metric of weights) {
      if (new Date(`${metric.date}T00:00:00`) < cutoff) continue;
      const value = weightInKilograms(metric);
      if (value !== null && !latestByDay.has(metric.date)) {
        latestByDay.set(metric.date, value);
      }
    }
    return [...latestByDay.entries()]
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, value]) => ({
        date,
        label: dateLabel(date, { month: "short", day: "numeric" }),
        weight: Number(value.toFixed(1)),
      }));
  }, [period, weights]);

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Activity size={18} className="text-brand-blue" />
          <div>
            <CardTitle className="text-sm">Your Progress</CardTitle>
            <CardDescription className="text-[11px]">
              Track your consistency over time.
            </CardDescription>
          </div>
        </div>
        <div className="flex rounded-full border border-border-soft bg-section p-0.5" role="group" aria-label="Progress chart period">
          {(["7D", "1M", "1Y"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onPeriodChange(option)}
              aria-pressed={period === option}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                period === option ? "bg-brand-blue text-white" : "text-text-muted hover:bg-section hover:text-text-deep"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {chartData.length === 0 ? (
        <EmptyState
          icon={<Activity size={20} />}
          title="No weight history for this period"
          description="Log a body weight measurement to see your progress here."
          action={
            <Link href="/health" className="text-xs font-semibold text-brand-blue hover:underline">
              Add a measurement
            </Link>
          }
        />
      ) : (
        <div className="mt-4 h-[240px] w-full" aria-label="Weight progress chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="profileWeightFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-teal)" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="var(--chart-teal)" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical />
              <XAxis
                dataKey="date"
                tickFormatter={(value: string) => dateLabel(value, { month: "short", day: "numeric" })}
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "var(--border-soft)" }}
                minTickGap={20}
              />
              <YAxis
                domain={["dataMin - 2", "dataMax + 2"]}
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={42}
                tickFormatter={(value: number) => `${value}`}
              />
              <Tooltip
                labelFormatter={(value) =>
                  dateLabel(String(value), { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
                formatter={(value) => [`${value} kg`, "Weight"]}
                contentStyle={{ border: "1px solid var(--border)", borderRadius: 8, boxShadow: "0 6px 20px rgba(0,0,0,.08)", fontSize: 12 }}
              />
              <Area type="monotone" dataKey="weight" stroke="none" fill="url(#profileWeightFill)" isAnimationActive={false} />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="var(--chart-teal)"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "var(--chart-teal)", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "var(--chart-teal)", stroke: "var(--bg-card)", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

function RecentActivity({ data }: { data: ProfileData }) {
  const recentMeal = [...data.meals].sort((a, b) =>
    `${b.meal_date}T${b.recorded_time ?? "00:00"}`.localeCompare(
      `${a.meal_date}T${a.recorded_time ?? "00:00"}`,
    ),
  )[0];
  const latestWater = data.waters[0];
  const latestWeight = data.weights[0];
  const latestActivity = data.activities[0];

  const rows: Array<{
    title: string;
    description: string;
    value: string;
    timestamp: string;
    icon: LucideComponent;
    color: string;
  }> = [];

  if (recentMeal) {
    const mealFoods = recentMeal.items.map((i) => i.food_name).filter(Boolean).slice(0, 3).join(" + ");
    rows.push({
      title: `${recentMeal.meal_type[0].toUpperCase()}${recentMeal.meal_type.slice(1)} logged`,
      description: mealFoods || "Meal recorded",
      value: formatRelativeTime(recentMeal.created_at, recentMeal.meal_date),
      timestamp: recentMeal.created_at,
      icon: Utensils,
      color: "chart-teal",
    });
  }
  if (latestWater) {
    const waterValue = waterInMilliliters(latestWater);
    rows.push({
      title: "Water intake",
      description: waterValue === null ? `${latestWater.value} ${latestWater.unit}` : waterValue >= 1000 ? `${(waterValue / 1000).toFixed(1)} L` : `${Math.round(waterValue)} ml`,
      value: formatRelativeTime(latestWater.created_at, latestWater.date),
      timestamp: latestWater.created_at,
      icon: Droplet,
      color: "chart-cyan",
    });
  }
  if (latestWeight) {
    rows.push({
      title: "Weight updated",
      description: `${latestWeight.value} ${latestWeight.unit}`,
      value: formatRelativeTime(latestWeight.created_at, latestWeight.date),
      timestamp: latestWeight.created_at,
      icon: Scale,
      color: "chart-teal",
    });
  }
  if (latestActivity) {
    rows.push({
      title: "Activity tracked",
      description: `${latestActivity.value} ${latestActivity.unit}`,
      value: formatRelativeTime(latestActivity.created_at, latestActivity.date),
      timestamp: latestActivity.created_at,
      icon: HeartPulse,
      color: "chart-purple",
    });
  }

  rows.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Clock3 size={18} className="text-brand-blue" />
          <div>
            <CardTitle className="text-sm">Recent Activity</CardTitle>
            <CardDescription className="text-[11px]">Your latest activity.</CardDescription>
          </div>
        </div>
        <Link href="/activity" className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-brand-blue hover:underline">
          View All <ArrowRight size={12} />
        </Link>
      </div>
      {rows.length ? (
        <ul className="mt-4 divide-y divide-border-soft">
          {rows.slice(0, 4).map((row) => {
            const Icon = row.icon;
            return (
              <li key={`${row.title}-${row.timestamp}`} className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2.5 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[32px_minmax(0,1fr)_minmax(90px,1fr)_auto]">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full ${row.color}-soft ${row.color}`}>
                  <Icon size={14} />
                </span>
                <span className="truncate text-sm text-text-deep">{row.title}</span>
                <span className="hidden truncate text-xs text-text-muted sm:block">{row.description}</span>
                <span className="whitespace-nowrap text-[11px] text-text-muted">{row.value}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-border-soft bg-section p-6 text-center">
          <Clock3 size={22} className="mx-auto text-text-light" />
          <p className="mt-2 text-sm font-medium text-text-deep">No recent activity yet</p>
          <p className="mt-1 text-xs text-text-muted">Your logged meals and health measurements will appear here.</p>
        </div>
      )}
    </section>
  );
}

function HealthTip() {
  const [showTips, setShowTips] = useState(false);
  return (
    <>
      <section className="relative overflow-hidden rounded-xl border border-brand-blue-soft bg-brand-blue-soft p-5 lg:p-6">
        <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border-[24px] border-white/20" />
        <div className="relative z-10 max-w-[62%]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-blue-dark">
              <Lightbulb size={19} />
            </span>
            <h2 className="text-[17px] font-semibold text-text-deep">Health Tip</h2>
          </div>
          <p className="mt-3 text-sm leading-5 text-text-body">
            Small, consistent choices can make healthy habits easier to keep.
          </p>
          <button
            type="button"
            onClick={() => setShowTips(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-brand-blue-dark"
          >
            View Tips <ArrowRight size={14} />
          </button>
        </div>
        <Image
          src="/images/hero-bowl.jpg"
          alt="Balanced bowl"
          width={200}
          height={140}
          className="absolute -bottom-2 -right-4 h-[140px] w-[45%] rounded-lg object-cover object-center opacity-40"
        />
      </section>
      {showTips && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setShowTips(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="health-tips-title"
            className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue-soft text-brand-blue">
                <Lightbulb size={20} />
              </span>
              <h2 id="health-tips-title" className="text-lg font-semibold text-text-deep">
                Everyday wellness tips
              </h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-text-body">
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-chart-teal" />
                Add a fruit or vegetable to one meal today.
              </li>
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-chart-teal" />
                Keep water nearby and drink regularly throughout the day.
              </li>
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-chart-teal" />
                Choose a movement break that feels comfortable for you.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowTips(false)}
              className="mt-6 w-full rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-dark"
            >
              Done
            </button>
          </section>
        </div>
      )}
    </>
  );
}

function SelectedProfileTab({
  tab,
  data,
  period,
  onPeriodChange,
}: {
  tab: Exclude<ProfileTab, "overview">;
  data: ProfileData;
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
}) {
  if (tab === "personal") {
    return (
      <ProfileSection icon={UserRound} title="Personal Information">
        <div className="grid gap-x-6 lg:grid-cols-2">
          <DetailRow label="Full name" value={data.user.name || "Not provided"} />
          <DetailRow label="Email address" value={data.user.email || "Not provided"} />
          <DetailRow label="Member since" value={data.user.createdAt ? dateLabel(data.user.createdAt) : "Not available"} />
          <DetailRow label="Date of birth" value={data.profile.dateOfBirth ? dateLabel(data.profile.dateOfBirth, { year: "numeric", month: "long", day: "numeric" }) : "Not set"} />
          <DetailRow label="Location" value={data.profile.location || "Not set"} />
          <DetailRow label="Short bio" value={data.profile.bio || "Not provided"} />
          <DetailRow label="Account status" value="Active" />
        </div>
        <Link href="/settings" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-brand-blue bg-brand-blue px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-blue-dark">
          <Pencil size={14} className="mr-1" />
          Edit personal information
        </Link>
      </ProfileSection>
    );
  }

  if (tab === "metrics") {
    const latestWeight = data.weights[0];
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <ProfileSection icon={Scale} title="Body Metrics">
          <div className="grid gap-x-6 lg:grid-cols-2">
            <DetailRow label="Height" value={data.profile.height > 0 ? `${data.profile.height} cm` : "Not set"} />
            <DetailRow label="Current weight" value={latestWeight ? `${latestWeight.value} ${latestWeight.unit}` : data.profile.weight > 0 ? `${data.profile.weight} kg` : "Not set"} />
            <DetailRow label="Age" value={data.profile.age > 0 ? `${data.profile.age} years` : "Not set"} />
            <DetailRow label="Target weight" value={data.profile.targetWeight && data.profile.targetWeight > 0 ? `${data.profile.targetWeight} kg` : "Not set"} />
            <DetailRow label="Activity level" value={data.profile.activityLevel.replaceAll("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())} />
          </div>
          <Link href="/health" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-brand-blue bg-brand-blue px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-blue-dark">
            <ArrowRight size={14} className="mr-1" />
            Manage measurements
          </Link>
        </ProfileSection>
        <YourProgress weights={data.weights} period={period} onPeriodChange={onPeriodChange} />
      </div>
    );
  }

  if (tab === "goals") {
    const goals = [
      ["Daily calories", data.goals.calories, "kcal"],
      ["Protein", data.goals.protein, "g"],
      ["Carbohydrates", data.goals.carbs, "g"],
      ["Fat", data.goals.fat, "g"],
    ] as const;
    return (
      <ProfileSection icon={Target} title="Health Goals">
        <p className="text-sm text-text-muted">Your current nutrition targets from your health plan.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map(([label, value, unit]) => (
            <div key={label} className="rounded-lg border border-border-soft bg-section p-3">
              <p className="text-[11px] font-medium text-text-muted">{label}</p>
              <p className="mt-1 tabular-nums text-lg font-semibold text-text-deep">
                {value > 0 ? Math.round(value).toLocaleString() : "Not set"}
                {value > 0 && <span className="ml-1 text-xs font-medium text-text-muted">{unit}</span>}
              </p>
            </div>
          ))}
        </div>
        <Link href="/goals" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-brand-blue bg-brand-blue px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-blue-dark">
          <ArrowRight size={14} className="mr-1" />
          Update goals
        </Link>
      </ProfileSection>
    );
  }

  const preferences = data.profile.dietaryPreferences ?? [];
  const allergies = data.profile.allergies ?? [];
  return (
    <ProfileSection icon={Apple} title="Dietary Preferences">
      {preferences.length === 0 && allergies.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-soft bg-section p-8 text-center">
          <Apple size={26} className="mx-auto text-text-light" />
          <h3 className="mt-3 text-sm font-semibold text-text-deep">No dietary preferences saved</h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-6 text-text-muted">Add preferences and allergies from settings to personalize your food choices.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-soft bg-section p-3">
            <p className="text-[11px] font-medium text-text-muted">Preferences</p>
            <p className="mt-2 text-sm font-semibold text-text-deep">{preferences.length ? preferences.join(", ") : "None specified"}</p>
          </div>
          <div className="rounded-lg border border-border-soft bg-section p-3">
            <p className="text-[11px] font-medium text-text-muted">Allergies</p>
            <p className="mt-2 text-sm font-semibold text-text-deep">{allergies.length ? allergies.join(", ") : "None specified"}</p>
          </div>
        </div>
      )}
      <Link href="/settings" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-brand-blue bg-brand-blue px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-blue-dark">
        <Pencil size={14} className="mr-1" />
        Manage preferences
      </Link>
    </ProfileSection>
  );
}

function ProfileSection({
  icon,
  title,
  children,
}: {
  icon: LucideComponent;
  title: string;
  children: React.ReactNode;
}) {
  const Icon = icon;
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm lg:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
          <Icon size={17} strokeWidth={2} />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-text-deep">{title}</h2>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border-soft py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-text-muted">{label}</span>
      <span className="break-all text-sm font-medium text-text-deep" suppressHydrationWarning>{value}</span>
    </div>
  );
}

function countEntries(data: ProfileData): number {
  return data.meals.length + data.weights.length + data.waters.length + data.activities.length;
}
