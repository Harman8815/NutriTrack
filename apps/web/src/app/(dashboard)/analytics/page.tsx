"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Scale, Flame } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { ContextPhoto } from "@/components/ui/ContextPhoto";
import {
  getDailySummaryApi,
  getGoalsApi,
  type DailySummaryResponse,
} from "@/lib/api";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";

const MACROS = [
  { key: "protein", label: "Protein", color: "var(--chart-teal)" },
  { key: "carbs", label: "Carbohydrates", color: "var(--chart-orange)" },
  { key: "fat", label: "Fat", color: "var(--chart-purple)" },
];

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatRangeLabel(range: string, endISO: string): string {
  if (range === "daily") return formatDate(endISO);
  const start = new Date(endISO);
  start.setDate(start.getDate() - (range === "weekly" ? 6 : 29));
  return `${formatDate(start.toISOString().slice(0, 10))} – ${formatDate(endISO)}`;
}

export default function AnalyticsPage() {
  const searchParams = useSearchParams();
  const { selectedDate } = useSelectedDate();
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">(
    (searchParams.get("range") as "daily" | "weekly" | "monthly") ?? "weekly",
  );
  const [days, setDays] = useState<
    Array<{
      iso: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    }>
  >([]);
  const [goals, setGoals] = useState<{
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>({
    calories: 2200,
    protein: 150,
    carbs: 250,
    fat: 70,
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    setRange(
      (searchParams.get("range") as "daily" | "weekly" | "monthly") ?? "weekly",
    );
  }, [searchParams]);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    const dayCount = range === "daily" ? 14 : range === "weekly" ? 7 : 30;
    const dates: string[] = [];
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    try {
      const [summaryResults, fetchedGoals] = await Promise.all([
        Promise.all(
          dates.map(async (date) => {
            try {
              return { date, summary: await getDailySummaryApi(date) };
            } catch {
              return { date, summary: null as DailySummaryResponse | null };
            }
          }),
        ),
        getGoalsApi().catch(() => null),
      ]);

      const mapped = summaryResults
        .filter((r) => r.summary !== null)
        .map((r) => ({
          iso: r.date,
          calories: r.summary!.consumed.calories ?? 0,
          protein: r.summary!.consumed.protein_g ?? 0,
          carbs: r.summary!.consumed.carbs_g ?? 0,
          fat: r.summary!.consumed.fat_g ?? 0,
        }));

      if (mapped.length === 0) {
        setStatus("error");
        setError("No nutrition data available for this period.");
        return;
      }

      setDays(mapped);

      if (fetchedGoals) {
        setGoals({
          calories: fetchedGoals.calories || 2200,
          protein: fetchedGoals.protein || 150,
          carbs: fetchedGoals.carbs || 250,
          fat: fetchedGoals.fat || 70,
        });
      }

      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setError((err as Error).message || "Failed to load analytics.");
    }
  }, [range, selectedDate]);

  useEffect(() => {
    load();
  }, [load]);

  const latest = days[days.length - 1];
  const { avgCalories, avgProtein, avgCarbs, avgFat } = useMemo(() => {
    const totalCalories = days.reduce((s, d) => s + d.calories, 0);
    const totalProtein = days.reduce((s, d) => s + d.protein, 0);
    const totalCarbs = days.reduce((s, d) => s + d.carbs, 0);
    const totalFat = days.reduce((s, d) => s + d.fat, 0);
    return {
      avgCalories: days.length ? Math.round(totalCalories / days.length) : 0,
      avgProtein: days.length ? Math.round(totalProtein / days.length) : 0,
      avgCarbs: days.length ? Math.round(totalCarbs / days.length) : 0,
      avgFat: days.length ? Math.round(totalFat / days.length) : 0,
    };
  }, [days]);

  const chartData = useMemo(() => days, [days]);
  const maxCalories = useMemo(() => {
    const dayMax = days.reduce((m, d) => Math.max(m, d.calories), 0);
    return Math.max(goals.calories, dayMax);
  }, [days, goals.calories]);

  if (status === "loading") {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-1/2" />
          <Skeleton className="h-48 w-1/2" />
        </div>
      </PageContainer>
    );
  }

  if (status === "error") {
    return (
      <PageContainer>
        <div className="rounded-xl border border-error-soft bg-error-soft px-5 py-6 text-center">
          <p className="text-sm font-medium text-text-deep">
            {error || "Couldn't load nutrition data for this period."}
          </p>
          <Button
            type="button"
            onClick={load}
            className="mt-4 inline-flex items-center gap-2"
          >
            <Plus size={14} className="mr-1.5" />
            Try again
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {/* Hero: today's intake vs goal */}
      <div className="grid overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:grid-cols-[minmax(0,1.45fr)_minmax(230px,0.55fr)]">
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium text-text-muted">
                {formatRangeLabel(range, selectedDate)}
              </p>
              <h1 className="font-serif mt-1 text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                {latest?.calories ?? 0} kcal
              </h1>
              <p className="mt-1 text-xs text-text-muted">
                {latest ? `on ${formatDate(latest.iso)}` : "no data yet"}
                {goals.calories > 0 && latest
                  ? ` · ${latest.calories >= goals.calories ? "over" : "under"} goal by ${Math.abs(latest.calories - goals.calories)} kcal`
                  : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Flame size={20} className="text-chart-orange" />
              <span className="tabular-nums font-semibold text-text-deep">
                {avgCalories} kcal/day
              </span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Protein",
                value: `${avgProtein}g`,
                target: `${goals.protein}g`,
                color: "var(--chart-teal)",
              },
              {
                label: "Carbs",
                value: `${avgCarbs}g`,
                target: `${goals.carbs}g`,
                color: "var(--chart-orange)",
              },
              {
                label: "Fat",
                value: `${avgFat}g`,
                target: `${goals.fat}g`,
                color: "var(--chart-purple)",
              },
              {
                label: "Goal",
                value: `${goals.calories} kcal`,
                target: "daily",
                color: "var(--brand-blue)",
              },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-lg border border-border bg-input p-3"
              >
                <p className="text-[11px] font-medium text-text-muted">
                  {m.label}
                </p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="tabular-nums text-sm font-semibold text-text-deep">
                    {m.value}
                  </span>
                  <span className="text-[10px] text-text-muted">
                    / {m.target}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative isolate flex min-h-48 items-end overflow-hidden bg-brand-navy p-5 text-white lg:min-h-full">
          <ContextPhoto
            src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000&auto=format&fit=crop&q=80"
            alt="A balanced meal with colorful vegetables"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 -z-[5] bg-gradient-to-t from-brand-navy/90 via-brand-navy/35 to-transparent" />
          <div className="relative">
            <p className="text-xs font-medium text-white/75">Period average</p>
            <p className="mt-1 font-serif tabular-nums text-3xl font-semibold">
              {avgCalories.toLocaleString()} kcal
            </p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-white/80">
              {days.length} {days.length === 1 ? "day" : "days"} recorded,
              averaging
              {Math.abs(avgCalories - goals.calories).toLocaleString()} kcal
              {avgCalories >= goals.calories ? "above" : "below"} your daily
              target.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Calorie trend line chart */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm md:col-span-1">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <CardTitle className="text-sm">Calorie trend</CardTitle>
              <CardDescription className="text-[11px]">
                Daily intake against your goal.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-text-muted">
              <span className="flex items-center gap-1">
                <span className="h-1 w-1 bg-chart-teal rounded-full" />
                Intake
              </span>
              <span className="flex items-center gap-1">
                <span className="h-[1px] w-3 border-t border-dashed border-text-muted" />
                Goal
              </span>
            </div>
          </div>
          {days.length === 0 ? (
            <EmptyState
              icon={<Scale size={18} />}
              title="No calorie data"
              description="Log meals to see your intake trend."
            />
          ) : (
            <div className="h-[240px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    strokeOpacity={0.6}
                  />
                  <XAxis
                    dataKey="iso"
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                    domain={[0, maxCalories]}
                  />
                  <RechartsTooltip
                    content={
                      <ChartTooltip formatValue={(v) => `${Number(v)} kcal`} />
                    }
                  />
                  <ReferenceLine
                    y={goals.calories}
                    stroke="var(--chart-orange)"
                    strokeDasharray="4 4"
                    label={{
                      value: "Goal",
                      position: "insideTopRight",
                      fontSize: 10,
                      fill: "var(--chart-orange)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="var(--chart-teal)"
                    strokeWidth={2.5}
                    dot={{
                      r: 3,
                      fill: "var(--chart-teal)",
                      stroke: "var(--bg-card)",
                    }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Macro doughnut */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm md:col-span-1">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <CardTitle className="text-sm">Macronutrient mix</CardTitle>
              <CardDescription className="text-[11px]">
                Average daily distribution vs. goals.
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center justify-center h-[200px] sm:h-[260px]">
            <PieChart width={260} height={260}>
              <Pie
                data={[
                  {
                    name: "Protein",
                    value: avgProtein,
                    color: "var(--chart-teal)",
                  },
                  {
                    name: "Carbs",
                    value: avgCarbs,
                    color: "var(--chart-orange)",
                  },
                  { name: "Fat", value: avgFat, color: "var(--chart-purple)" },
                ]}
                cx={130}
                cy={130}
                innerRadius={70}
                outerRadius={110}
                startAngle={180}
                endAngle={0}
                labelLine={false}
                label={{
                  position: "outside",
                  fontSize: 11,
                  fill: "var(--text-muted)",
                }}
              >
                {MACROS.map((m) => (
                  <Cell key={m.key} fill={m.color} />
                ))}
              </Pie>
            </PieChart>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {MACROS.map((m) => {
              const val =
                m.key === "protein"
                  ? avgProtein
                  : m.key === "carbs"
                    ? avgCarbs
                    : avgFat;
              const goal =
                m.key === "protein"
                  ? goals.protein
                  : m.key === "carbs"
                    ? goals.carbs
                    : goals.fat;
              const pct = goal > 0 ? Math.round((val / goal) * 100) : 0;
              return (
                <div key={m.key} className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                  <span className="text-[11px] text-text-muted">{m.label}</span>
                  <span className="ml-auto tabular-nums text-xs font-semibold text-text-deep">
                    {val}g ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Weekly comparison */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm md:col-span-2">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <CardTitle className="text-sm">Weekly comparison</CardTitle>
              <CardDescription className="text-[11px]">
                Daily calories vs. goal over the period.
              </CardDescription>
            </div>
          </div>
          {days.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center">
              <EmptyState
                icon={<Flame size={18} />}
                title="No data"
                description="Log meals to see comparisons."
              />
            </div>
          ) : (
            <div className="h-[200px] sm:h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 28 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    strokeOpacity={0.6}
                  />
                  <XAxis
                    dataKey="iso"
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                    domain={[0, maxCalories]}
                  />
                  <RechartsTooltip
                    content={
                      <ChartTooltip formatValue={(v) => `${Number(v)} kcal`} />
                    }
                  />
                  <ReferenceLine
                    y={goals.calories}
                    stroke="var(--chart-orange)"
                    strokeDasharray="4 4"
                    label={{
                      value: "Goal",
                      position: "insideTopRight",
                      fontSize: 10,
                      fill: "var(--chart-orange)",
                    }}
                  />
                  <Bar
                    dataKey="calories"
                    fill="var(--chart-teal)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Quick log + goals */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm md:col-span-1">
          <CardTitle className="text-sm mb-3">Log a meal</CardTitle>
          <p className="text-xs text-text-muted mb-4">
            Record what you ate to keep your analytics up to date.
          </p>
          <Link
            href={`/nutrition?date=${selectedDate}`}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-input px-4 py-3 text-sm font-medium text-text-deep transition-colors hover:bg-section hover:text-brand-blue-dark w-full justify-center"
          >
            <Plus size={15} className="mr-1.5" />
            Log meal
          </Link>
          <div className="mt-5">
            <CardTitle className="text-sm mb-2">Review goals</CardTitle>
            <p className="text-xs text-text-muted mb-3">
              Adjust your daily calorie and macro targets.
            </p>
            <Button variant="outline" asChild className="w-full">
              <Link href="/goals">Open goals</Link>
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
