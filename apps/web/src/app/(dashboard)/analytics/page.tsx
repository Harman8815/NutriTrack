"use client";

import { useCallback, useEffect, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { getDailySummaryApi, getGoalsApi } from "@/lib/api";
import type { NutritionGoals } from "@/types";

type TimeRange = "daily" | "weekly" | "monthly";

function summarize(
  entries: Array<{
    calories: number;
    target: number;
    protein: number;
    carbs: number;
    fat: number;
  }>,
) {
  const count = entries.length;
  if (count === 0) return null;
  const avgCalories = Math.round(
    entries.reduce((s, e) => s + e.calories, 0) / count,
  );
  const avgTarget = Math.round(
    entries.reduce((s, e) => s + e.target, 0) / count,
  );
  const avgProtein = Math.round(
    entries.reduce((s, e) => s + e.protein, 0) / count,
  );
  const avgCarbs = Math.round(entries.reduce((s, e) => s + e.carbs, 0) / count);
  const avgFat = Math.round(entries.reduce((s, e) => s + e.fat, 0) / count);
  return { avgCalories, avgTarget, avgProtein, avgCarbs, avgFat };
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<TimeRange>("weekly");
  const [history, setHistory] = useState<
    Array<{
      label: string;
      calories: number;
      target: number;
      protein: number;
      carbs: number;
      fat: number;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [goals, setGoals] = useState<NutritionGoals>({
    id: "",
    userId: "",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const today = new Date();
      const days: string[] = [];
      const daysToLoad = range === "daily" ? 1 : range === "weekly" ? 7 : 30;
      for (let i = daysToLoad - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
      }
      const [results, savedGoals] = await Promise.all([
        Promise.all(days.map((date) => getDailySummaryApi(date))),
        getGoalsApi(),
      ]);
      setGoals(savedGoals);
      const mapped = results.map((data, idx) => ({
        label: days[idx].split("-").slice(1).join("/"),
        calories: data.consumed.calories ?? 0,
        target: data.targets?.daily_calories ?? 2200,
        protein: data.consumed.protein_g ?? 0,
        carbs: data.consumed.carbs_g ?? 0,
        fat: data.consumed.fat_g ?? 0,
      }));
      setHistory(mapped);
    } catch (err: any) {
      setError(err.message || "Failed to load analytics.");
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const summary = summarize(history);
  const current = range === "daily" ? history[history.length - 1] : null;
  const stats = summary ?? {
    avgCalories: 0,
    avgTarget: 2200,
    avgProtein: 0,
    avgCarbs: 0,
    avgFat: 0,
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      actions={
        <div className="inline-flex rounded-lg border border-[#E5E1D8] bg-white p-1">
          {(["daily", "weekly", "monthly"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRange(item)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                range === item
                  ? "bg-[#1B4332] text-white"
                  : "text-[#636B66] hover:text-[#1C1F1D]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg border border-[#C46A4A]/35 bg-[#F9EDE8] px-4 py-3 text-sm text-[#8F3F24]">
          {error}
        </div>
      )}
      <div className="space-y-6">
        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">
                Average Intake
              </p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {stats.avgCalories.toLocaleString()}{" "}
                <span className="text-sm font-normal text-[#636B66]">kcal</span>
              </p>
              <p className="mt-1 text-xs text-[#52796F]">
                Target: {stats.avgTarget.toLocaleString()} kcal
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Protein</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {stats.avgProtein}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">
                {range === "daily" && current
                  ? "Today"
                  : range === "weekly"
                    ? "7-day average"
                    : "30-day average"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Carbs</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {stats.avgCarbs}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">
                {range === "daily" && current
                  ? "Today"
                  : range === "weekly"
                    ? "7-day average"
                    : "30-day average"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Fat</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {stats.avgFat}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">
                {range === "daily" && current
                  ? "Today"
                  : range === "weekly"
                    ? "7-day average"
                    : "30-day average"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div>
                <CardTitle>Calorie Trend</CardTitle>
                <CardDescription>
                  Intake across the selected {range} period
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <EmptyState
                  icon="📊"
                  title="No calorie data yet"
                  description="Log meals to see your intake trend here."
                />
              ) : (
                <div className="mt-2 flex h-56 items-end justify-between gap-3">
                  {history.map((bar) => {
                    const maxCal = Math.max(
                      ...history.map((h) => h.calories),
                      stats.avgTarget,
                    );
                    const pct =
                      maxCal > 0
                        ? Math.round((bar.calories / maxCal) * 100)
                        : 0;
                    const over = bar.calories > bar.target;
                    return (
                      <div
                        key={bar.label}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                      >
                        <span className="tabular-nums text-[11px] font-medium text-[#636B66]">
                          {bar.calories}
                        </span>
                        <div className="flex h-40 w-full items-end rounded-md bg-[#FAF8F5] p-1">
                          <div
                            className={`w-full rounded-sm transition-all ${
                              over ? "bg-[#C88A2B]" : "bg-[#1B4332]"
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-[#636B66]">
                          {bar.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <div>
                <CardTitle>Macronutrient Breakdown</CardTitle>
                <CardDescription>
                  Average daily distribution vs. goals
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1C1F1D]">Protein</span>
                  <span className="tabular-nums text-[#636B66]">
                    {stats.avgProtein} / {goals.protein || 150} g
                  </span>
                </div>
                <ProgressBar
                  value={stats.avgProtein}
                  max={goals.protein || 150}
                  color="forest"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1C1F1D]">
                    Carbohydrates
                  </span>
                  <span className="tabular-nums text-[#636B66]">
                    {stats.avgCarbs} / {goals.carbs || 250} g
                  </span>
                </div>
                <ProgressBar
                  value={stats.avgCarbs}
                  max={goals.carbs || 250}
                  color="sage"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1C1F1D]">Fat</span>
                  <span className="tabular-nums text-[#636B66]">
                    {stats.avgFat} / {goals.fat || 70} g
                  </span>
                </div>
                <ProgressBar
                  value={stats.avgFat}
                  max={goals.fat || 70}
                  color="citrus"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
