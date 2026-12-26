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
  PersonStanding,
  Scale,
  Salad,
  Target,
  UserRound,
  Utensils,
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

type ProfileTab = "overview" | "personal" | "metrics" | "goals" | "diet";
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

interface ActivityRowData {
  title: string;
  description: string;
  value: string;
  timestamp: string;
  icon: LucideIcon;
  color: string;
}

const PROFILE_TABS: {
  id: ProfileTab;
  label: string;
  icon: LucideIcon;
}[] = [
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

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to load your profile.";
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

function weightInKilograms(metric: HealthMetricEntry): number | null {
  const unit = metric.unit.trim().toLowerCase();
  if (unit === "kg" || unit === "kilogram" || unit === "kilograms") {
    return metric.value;
  }
  if (
    unit === "lb" ||
    unit === "lbs" ||
    unit === "pound" ||
    unit === "pounds"
  ) {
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

function MetricTile({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E9E5DC] bg-[#FAF8F2] px-3 py-4 text-center">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#E5EDDF] text-[#236849]">
        <Icon size={20} strokeWidth={2} />
      </span>
      <p className="mt-2 text-xs font-medium text-[#6F756F]">{label}</p>
      <p className="mt-0.5 text-xl font-bold tracking-tight text-[#202521]">
        {value}
        {unit && <span className="ml-1 text-sm font-semibold">{unit}</span>}
      </p>
    </div>
  );
}

function CardHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E5EDDF] text-[#236849]">
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <div>
        <h2 className="text-[17px] font-semibold leading-6 text-[#202521]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-xs text-[#6F756F]">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-[#F0EDE6] py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-[#6F756F]">{label}</span>
      <span className="break-all text-sm font-medium text-[#202521]">
        {value}
      </span>
    </div>
  );
}

function ProfileSection({
  icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[20px] border border-[#E9E5DC] bg-white p-5 shadow-[0_2px_8px_rgba(32,37,33,0.035)] sm:p-6">
      <CardHeading icon={icon} title={title} />
      <div className="mt-5">{children}</div>
    </section>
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
    <section className="min-w-0 rounded-[20px] border border-[#E9E5DC] bg-white p-5 shadow-[0_2px_8px_rgba(32,37,33,0.035)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <CardHeading
          icon={Activity}
          title="Your Progress"
          subtitle="Track your consistency over time."
        />
        <div
          aria-label="Progress chart period"
          className="flex rounded-full border border-[#E9E5DC] bg-[#FAF8F2] p-0.5"
          role="group"
        >
          {(["7D", "1M", "1Y"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onPeriodChange(option)}
              aria-pressed={period === option}
              className={`min-w-14 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                period === option
                  ? "bg-[#174B38] text-white"
                  : "text-[#6F756F] hover:bg-[#E5EDDF] hover:text-[#174B38]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-5 flex h-[240px] flex-col items-center justify-center rounded-xl bg-[#FAF8F2] px-5 text-center">
          <Activity size={25} className="text-[#8BA58A]" />
          <p className="mt-2 text-sm font-medium text-[#39443D]">
            No weight history for this period
          </p>
          <p className="mt-1 text-xs text-[#7D837D]">
            Log a body weight measurement to see your progress here.
          </p>
          <Link
            href="/health"
            className="mt-3 text-xs font-semibold text-[#236849] hover:underline"
          >
            Add a measurement
          </Link>
        </div>
      ) : (
        <div
          className="mt-5 h-[240px] w-full"
          aria-label="Weight progress chart"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="profileWeightFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#236849" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#236849" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#EEECE5" vertical />
              <XAxis
                dataKey="date"
                tickFormatter={(value: string) =>
                  dateLabel(value, { month: "short", day: "numeric" })
                }
                tick={{ fill: "#777D77", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#E9E5DC" }}
                minTickGap={20}
              />
              <YAxis
                domain={["dataMin - 2", "dataMax + 2"]}
                tick={{ fill: "#777D77", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={42}
                tickFormatter={(value: number) => `${value}`}
              />
              <Tooltip
                labelFormatter={(value) =>
                  dateLabel(String(value), {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                }
                formatter={(value) => [`${value} kg`, "Weight"]}
                contentStyle={{
                  border: "1px solid #E9E5DC",
                  borderRadius: 12,
                  boxShadow: "0 6px 20px rgba(32,37,33,.08)",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="weight"
                stroke="none"
                fill="url(#profileWeightFill)"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#174B38"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#174B38", strokeWidth: 0 }}
                activeDot={{
                  r: 5,
                  fill: "#174B38",
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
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
  const recentMeal = [...data.meals].sort((mealA, mealB) =>
    `${mealB.meal_date}T${mealB.recorded_time ?? "00:00"}`.localeCompare(
      `${mealA.meal_date}T${mealA.recorded_time ?? "00:00"}`,
    ),
  )[0];
  const latestWater = data.waters[0];
  const latestWeight = data.weights[0];
  const latestActivity = data.activities[0];
  const rows: ActivityRowData[] = [];

  if (recentMeal) {
    const mealFoods = recentMeal.items
      .map((item) => item.food_name)
      .filter(Boolean)
      .slice(0, 3)
      .join(" + ");
    rows.push({
      title: `${recentMeal.meal_type[0].toUpperCase()}${recentMeal.meal_type.slice(1)} logged`,
      description: mealFoods || "Meal recorded",
      value: formatRelativeTime(recentMeal.created_at, recentMeal.meal_date),
      timestamp: recentMeal.created_at,
      icon: Utensils,
      color: "text-[#236849] bg-[#E5EDDF]",
    });
  }

  if (latestWater) {
    const waterValue = waterInMilliliters(latestWater);
    rows.push({
      title: "Water intake",
      description:
        waterValue === null
          ? `${latestWater.value} ${latestWater.unit}`
          : waterValue >= 1000
            ? `${(waterValue / 1000).toFixed(1)} L`
            : `${Math.round(waterValue)} ml`,
      value: formatRelativeTime(latestWater.created_at, latestWater.date),
      timestamp: latestWater.created_at,
      icon: Droplet,
      color: "text-[#3999D6] bg-[#E8F3FA]",
    });
  }

  if (latestWeight) {
    rows.push({
      title: "Weight updated",
      description: `${latestWeight.value} ${latestWeight.unit}`,
      value: formatRelativeTime(latestWeight.created_at, latestWeight.date),
      timestamp: latestWeight.created_at,
      icon: Scale,
      color: "text-[#236849] bg-[#E5EDDF]",
    });
  }

  if (latestActivity) {
    rows.push({
      title: "Activity tracked",
      description: `${latestActivity.value} ${latestActivity.unit}`,
      value: formatRelativeTime(latestActivity.created_at, latestActivity.date),
      timestamp: latestActivity.created_at,
      icon: HeartPulse,
      color: "text-[#C17B2A] bg-[#FFF2DF]",
    });
  }

  rows.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  return (
    <section className="rounded-[20px] border border-[#E9E5DC] bg-white p-5 shadow-[0_2px_8px_rgba(32,37,33,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <CardHeading
          icon={Clock3}
          title="Recent Activity"
          subtitle="Your latest activity."
        />
        <Link
          href="/activity"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#236849] hover:text-[#174B38]"
        >
          View All <ArrowRight size={15} />
        </Link>
      </div>
      {rows.length ? (
        <ul className="mt-4 divide-y divide-[#F0EDE6]">
          {rows.slice(0, 4).map((row) => {
            const Icon = row.icon;
            return (
              <li
                key={`${row.title}-${row.timestamp}`}
                className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2.5 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[32px_minmax(0,1fr)_minmax(90px,1fr)_auto]"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${row.color}`}
                >
                  <Icon size={15} />
                </span>
                <span className="truncate text-xs font-semibold text-[#202521]">
                  {row.title}
                </span>
                <span className="hidden truncate text-xs text-[#777D77] sm:block">
                  {row.description}
                </span>
                <span className="whitespace-nowrap text-[11px] text-[#777D77]">
                  {row.value}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl bg-[#FAF8F2] px-4 py-6 text-center">
          <Clock3 size={22} className="mx-auto text-[#8BA58A]" />
          <p className="mt-2 text-sm font-medium text-[#39443D]">
            No recent activity yet
          </p>
          <p className="mt-1 text-xs text-[#7D837D]">
            Your logged meals and health measurements will appear here.
          </p>
        </div>
      )}
    </section>
  );
}

function HealthTip() {
  const [showTips, setShowTips] = useState(false);

  return (
    <>
      <section className="relative min-h-[178px] overflow-hidden rounded-[20px] border border-[#DEE7D7] bg-[#E5EDDF] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-white/20" />
        <div className="relative z-10 max-w-[62%]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C9DCC1] text-[#174B38]">
              <Lightbulb size={19} />
            </span>
            <h2 className="text-[17px] font-semibold text-[#202521]">
              Health Tip
            </h2>
          </div>
          <p className="mt-3 text-sm leading-5 text-[#4F5B50]">
            Small, consistent choices can make healthy habits easier to keep.
          </p>
          <button
            type="button"
            onClick={() => setShowTips(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#174B38] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#236849]"
          >
            View Tips <ArrowRight size={14} />
          </button>
        </div>
        <Image
          src="/images/hero-bowl.jpg"
          alt="A balanced bowl with greens, grains, and vegetables"
          width={300}
          height={220}
          priority
          className="absolute -bottom-2 -right-5 h-[150px] w-[48%] rounded-l-[90px] object-cover object-center sm:right-0 sm:h-[178px] sm:w-[45%]"
        />
        <div
          className="pointer-events-none absolute bottom-2 right-[40%] hidden text-[#80A96F] sm:block"
          aria-hidden="true"
        >
          <Salad size={23} strokeWidth={1.7} />
        </div>
      </section>

      {showTips && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#16231D]/40 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setShowTips(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="health-tips-title"
            className="w-full max-w-md rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5EDDF] text-[#174B38]">
                <Lightbulb size={20} />
              </span>
              <h2
                id="health-tips-title"
                className="text-lg font-semibold text-[#202521]"
              >
                Everyday wellness tips
              </h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-[#59615A]">
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-[#236849]" />
                Add a fruit or vegetable to one meal today.
              </li>
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-[#236849]" />
                Keep water nearby and drink regularly throughout the day.
              </li>
              <li className="flex gap-2">
                <Check size={17} className="mt-1 shrink-0 text-[#236849]" />
                Choose a movement break that feels comfortable for you.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowTips(false)}
              className="mt-6 w-full rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
            >
              Done
            </button>
          </section>
        </div>
      )}
    </>
  );
}

function OverviewSection({
  data,
  period,
  onPeriodChange,
}: {
  data: ProfileData;
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
}) {
  const today = localDateString(new Date());
  const todayWater = data.waters
    .filter((metric) => metric.date === today)
    .reduce((total, metric) => total + (waterInMilliliters(metric) ?? 0), 0);
  const latestWeight = data.weights[0];
  const weightValue = latestWeight
    ? `${latestWeight.value} ${latestWeight.unit}`
    : data.profile.weight > 0
      ? `${data.profile.weight} kg`
      : "Not set";
  const ageValue = data.profile.age > 0 ? String(data.profile.age) : "Not set";
  const caloriesValue =
    data.goals.calories > 0
      ? `${Math.round(data.goals.calories).toLocaleString()} kcal`
      : "Not set";
  const waterValue =
    todayWater >= 1000
      ? `${(todayWater / 1000).toFixed(1)} L`
      : todayWater > 0
        ? `${Math.round(todayWater)} ml`
        : "No logs";

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-[20px] border border-[#E9E5DC] bg-white p-5 shadow-[0_2px_8px_rgba(32,37,33,0.035)] sm:p-6">
          <CardHeading
            icon={Activity}
            title="Your Health Overview"
            subtitle="A quick snapshot of your health journey."
          />
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <MetricTile
              icon={PersonStanding}
              label="Height"
              value={
                data.profile.height > 0 ? String(data.profile.height) : "—"
              }
              unit={data.profile.height > 0 ? "cm" : undefined}
            />
            <MetricTile icon={Scale} label="Weight" value={weightValue} />
            <MetricTile icon={CalendarDays} label="Age" value={ageValue} />
          </div>

          <div className="mt-5">
            <div className="mb-2.5 flex items-center gap-2">
              <Flame size={17} className="text-[#F3A13B]" />
              <h3 className="text-sm font-semibold text-[#202521]">
                Nutrition Targets
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-[#F0E6D8] bg-[#FBF6EF] px-3 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF0D9] text-[#E8952E]">
                  <Flame size={18} fill="currentColor" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6F756F]">Daily Calories</p>
                  <p className="truncate text-sm font-bold text-[#202521] sm:text-base">
                    {caloriesValue}
                  </p>
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-[#E5EDF2] bg-[#F5F9FB] px-3 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E5F1F8] text-[#3999D6]">
                  <Droplet size={18} fill="currentColor" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6F756F]">
                    Water logged today
                  </p>
                  <p className="truncate text-sm font-bold text-[#202521] sm:text-base">
                    {waterValue}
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

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <RecentActivity data={data} />
        <HealthTip />
      </div>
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
        <div className="grid gap-x-8 sm:grid-cols-2">
          <DetailRow
            label="Full name"
            value={data.user.name || "Not provided"}
          />
          <DetailRow
            label="Email address"
            value={data.user.email || "Not provided"}
          />
          <DetailRow
            label="Member since"
            value={
              data.user.createdAt
                ? dateLabel(data.user.createdAt)
                : "Not available"
            }
          />
          <DetailRow
            label="Date of birth"
            value={
              data.profile.dateOfBirth
                ? dateLabel(data.profile.dateOfBirth, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Not set"
            }
          />
          <DetailRow
            label="Location"
            value={data.profile.location || "Not set"}
          />
          <DetailRow
            label="Short bio"
            value={data.profile.bio || "Not provided"}
          />
          <DetailRow label="Account status" value="Active" />
        </div>
        <Link
          href="/settings"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
        >
          Edit personal information <Pencil size={15} />
        </Link>
      </ProfileSection>
    );
  }

  if (tab === "metrics") {
    const latestWeight = data.weights[0];
    return (
      <div className="grid gap-4 xl:grid-cols-2">
        <ProfileSection icon={PersonStanding} title="Body Metrics">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <DetailRow
              label="Height"
              value={
                data.profile.height > 0
                  ? `${data.profile.height} cm`
                  : "Not set"
              }
            />
            <DetailRow
              label="Current weight"
              value={
                latestWeight
                  ? `${latestWeight.value} ${latestWeight.unit}`
                  : data.profile.weight > 0
                    ? `${data.profile.weight} kg`
                    : "Not set"
              }
            />
            <DetailRow
              label="Age"
              value={
                data.profile.age > 0 ? `${data.profile.age} years` : "Not set"
              }
            />
            <DetailRow
              label="Target weight"
              value={
                data.profile.targetWeight && data.profile.targetWeight > 0
                  ? `${data.profile.targetWeight} kg`
                  : "Not set"
              }
            />
            <DetailRow
              label="Activity level"
              value={data.profile.activityLevel
                .replaceAll("_", " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase())}
            />
          </div>
          <Link
            href="/health"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
          >
            Manage measurements <ArrowRight size={15} />
          </Link>
        </ProfileSection>
        <YourProgress
          weights={data.weights}
          period={period}
          onPeriodChange={onPeriodChange}
        />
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
        <p className="text-sm text-[#6F756F]">
          Your current nutrition targets from your health plan.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {goals.map(([label, value, unit]) => (
            <div
              key={label}
              className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F2] p-4"
            >
              <p className="text-xs text-[#6F756F]">{label}</p>
              <p className="mt-1 text-xl font-bold text-[#202521]">
                {value > 0 ? Math.round(value).toLocaleString() : "Not set"}
                {value > 0 && (
                  <span className="ml-1 text-sm font-medium">{unit}</span>
                )}
              </p>
            </div>
          ))}
        </div>
        <Link
          href="/goals"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
        >
          Update goals <ArrowRight size={15} />
        </Link>
      </ProfileSection>
    );
  }

  const preferences = data.profile.dietaryPreferences ?? [];
  const allergies = data.profile.allergies ?? [];
  return (
    <ProfileSection icon={Apple} title="Dietary Preferences">
      {preferences.length === 0 && allergies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8DED3] bg-[#FAFBF8] px-5 py-8 text-center">
          <Apple size={26} className="mx-auto text-[#789274]" />
          <h3 className="mt-3 text-sm font-semibold text-[#39443D]">
            No dietary preferences saved
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#777D77]">
            Add preferences and allergies from settings to personalize your food
            choices.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F2] p-4">
            <p className="text-xs font-medium text-[#6F756F]">Preferences</p>
            <p className="mt-2 text-sm font-semibold text-[#202521]">
              {preferences.length ? preferences.join(", ") : "None specified"}
            </p>
          </div>
          <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F2] p-4">
            <p className="text-xs font-medium text-[#6F756F]">Allergies</p>
            <p className="mt-2 text-sm font-semibold text-[#202521]">
              {allergies.length ? allergies.join(", ") : "None specified"}
            </p>
          </div>
        </div>
      )}
      <Link
        href="/settings"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
      >
        Manage preferences <Pencil size={15} />
      </Link>
    </ProfileSection>
  );
}

async function fetchProfilePageData(): Promise<ProfileData> {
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

  return {
    user,
    profile,
    goals,
    meals: meals.results,
    weights: [
      ...firstWeights.results,
      ...weightPages.flatMap((page) => page.results),
    ],
    waters: waters.results,
    activities: activities.results,
  };
}

export default function ProfilePage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [period, setPeriod] = useState<ChartPeriod>("7D");

  const loadData = useCallback(async () => {
    try {
      setData(await fetchProfilePageData());
      setError("");
    } catch (loadError: unknown) {
      setError(getErrorMessage(loadError));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetchProfilePageData()
      .then((profileData) => {
        if (active) {
          setData(profileData);
          setError("");
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(getErrorMessage(loadError));
          setData(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-4 pb-8" aria-live="polite">
        <div className="h-[150px] animate-pulse rounded-[20px] bg-[#E8ECDD]" />
        <div className="h-12 animate-pulse rounded-2xl bg-white/80" />
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="h-[340px] animate-pulse rounded-[20px] bg-white" />
          <div className="h-[340px] animate-pulse rounded-[20px] bg-white" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl rounded-[20px] border border-[#E9E5DC] bg-white p-8 text-center">
        <HeartPulse size={28} className="mx-auto text-[#789274]" />
        <h1 className="mt-3 text-lg font-semibold text-[#202521]">
          Unable to load your profile
        </h1>
        <p className="mt-2 text-sm text-[#6F756F]">
          {error || "Profile information is not available right now."}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            void loadData();
          }}
          className="mt-5 rounded-lg bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#236849]"
        >
          Try again
        </button>
      </div>
    );
  }

  const initials =
    data.user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || data.user.email.slice(0, 1).toUpperCase();
  const firstName = data.user.name.trim().split(/\s+/)[0] || "there";
  const joinedDate = data.user.createdAt
    ? dateLabel(data.user.createdAt, { month: "short", year: "numeric" })
    : "Member";

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 pb-8">
      <section className="relative isolate grid min-h-[154px] overflow-hidden rounded-[20px] border border-[#DFE7D7] bg-[#E9EFDF] px-5 py-5 sm:px-7 lg:grid-cols-[minmax(0,1fr)_minmax(260px,1fr)_auto] lg:items-center lg:gap-5 lg:px-8">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-12 -top-20 h-56 w-56 rounded-full border-[26px] border-white/20" />
          <div className="absolute left-[38%] top-[-7rem] h-64 w-64 rounded-full border-[30px] border-[#D9E5D0]/50" />
          <div className="absolute bottom-[-8rem] right-[22%] h-56 w-56 rounded-full border-[24px] border-white/20" />
        </div>
        <div className="relative z-10 flex min-w-0 items-center gap-4 sm:gap-5">
          <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white/80 bg-[#174B38] text-2xl font-semibold text-white shadow-sm sm:h-[82px] sm:w-[82px]">
            {data.profile.avatar_url ? (
              <Image
                src={data.profile.avatar_url}
                alt={`${data.user.name}'s profile`}
                width={82}
                height={82}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-[#202521]">
              {data.user.name}
            </h1>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-sm text-[#626B63]">
              <Mail size={14} className="shrink-0" />
              <span className="truncate">{data.user.email}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C9DCC1] px-2.5 py-1 text-[11px] font-semibold text-[#174B38]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2E8B57]" />
                Profile Active
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#59645A]">
                <CalendarDays size={13} />
                Joined {joinedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 min-w-0 lg:mt-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#344239]">
              Profile Completion
            </p>
            <span className="text-sm font-bold tabular-nums text-[#202521]">
              {completion}%
            </span>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#D5DFD0]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completion}
            aria-label="Profile completion"
          >
            <div
              className="h-full rounded-full bg-[#236849] transition-[width]"
              style={{ width: `${completion}%` }}
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-[#626B63]">
            {completion === 100
              ? "Your profile is complete. Keep your details up to date."
              : `Add your missing health details to complete your profile, ${firstName}.`}
          </p>
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between gap-3 lg:mt-0 lg:justify-end">
          <Link
            href="/settings"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#174B38] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#236849]"
          >
            <Pencil size={16} /> Edit Profile
          </Link>
          <Image
            src="/images/profile-person.svg"
            alt=""
            width={190}
            height={150}
            priority
            className="absolute -bottom-5 right-0 hidden h-[145px] w-[180px] object-contain lg:block"
          />
        </div>
      </section>

      <nav
        aria-label="Profile sections"
        role="tablist"
        className="flex w-full gap-1 overflow-x-auto rounded-2xl border border-[#E9E5DC] bg-white/70 p-1.5 shadow-[0_1px_4px_rgba(32,37,33,0.025)]"
      >
        {PROFILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`profile-tab-${tab.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls="profile-tabpanel"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors sm:flex-1 sm:px-4 sm:text-sm ${
                selected
                  ? "bg-[#174B38] text-white shadow-sm"
                  : "text-[#59615A] hover:bg-[#F1F4EE] hover:text-[#174B38]"
              }`}
            >
              <Icon size={17} strokeWidth={2} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {activeTab === "overview" ? (
        <div
          id="profile-tabpanel"
          role="tabpanel"
          aria-labelledby="profile-tab-overview"
          tabIndex={0}
          className="outline-none"
        >
          <OverviewSection
            data={data}
            period={period}
            onPeriodChange={setPeriod}
          />
        </div>
      ) : (
        <div
          id="profile-tabpanel"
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
          <div className="grid gap-4 xl:grid-cols-2">
            <RecentActivity data={data} />
            <HealthTip />
          </div>
        </div>
      )}
    </div>
  );
}
