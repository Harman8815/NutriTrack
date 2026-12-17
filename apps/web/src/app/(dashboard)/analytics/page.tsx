"use client";

import { useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";

type TimeRange = "daily" | "weekly" | "monthly";

const RANGE_DATA: Record<
  TimeRange,
  {
    avgCalories: number;
    targetCalories: number;
    proteinAvg: number;
    carbsAvg: number;
    fatAvg: number;
    bars: { label: string; value: number }[];
  }
> = {
  daily: {
    avgCalories: 1680,
    targetCalories: 2200,
    proteinAvg: 118,
    carbsAvg: 185,
    fatAvg: 52,
    bars: [
      { label: "Breakfast", value: 420 },
      { label: "Lunch", value: 640 },
      { label: "Snack", value: 160 },
      { label: "Dinner", value: 460 },
    ],
  },
  weekly: {
    avgCalories: 2016,
    targetCalories: 2200,
    proteinAvg: 138,
    carbsAvg: 220,
    fatAvg: 64,
    bars: [
      { label: "Mon", value: 2050 },
      { label: "Tue", value: 2180 },
      { label: "Wed", value: 1940 },
      { label: "Thu", value: 2260 },
      { label: "Fri", value: 2110 },
      { label: "Sat", value: 1890 },
      { label: "Sun", value: 1680 },
    ],
  },
  monthly: {
    avgCalories: 2090,
    targetCalories: 2200,
    proteinAvg: 142,
    carbsAvg: 230,
    fatAvg: 66,
    bars: [
      { label: "Wk 1", value: 2140 },
      { label: "Wk 2", value: 2080 },
      { label: "Wk 3", value: 2120 },
      { label: "Wk 4", value: 2020 },
    ],
  },
};

export default function AnalyticsPage() {
  const [range, setRange] = useState<TimeRange>("weekly");
  const current = RANGE_DATA[range];
  const maxBar = Math.max(...current.bars.map((b) => b.value), current.targetCalories);

  return (
    <PageContainer
      title="Nutrition Analytics"
      description="Calorie trends, macronutrient distribution, and target adherence."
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
      <div className="space-y-6">
        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">
                Average Intake
              </p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {current.avgCalories.toLocaleString()}{" "}
                <span className="text-sm font-normal text-[#636B66]">kcal</span>
              </p>
              <p className="mt-1 text-xs text-[#52796F]">
                Target: {current.targetCalories.toLocaleString()} kcal
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Protein</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {current.proteinAvg}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">~28% of calories</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Carbs</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {current.carbsAvg}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">~44% of calories</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-[#636B66]">Avg Fat</p>
              <p className="tabular-nums mt-2 text-2xl font-semibold text-[#1C1F1D]">
                {current.fatAvg}{" "}
                <span className="text-sm font-normal text-[#636B66]">g</span>
              </p>
              <p className="mt-1 text-xs text-[#636B66]">~28% of calories</p>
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
              <div className="mt-2 flex h-56 items-end justify-between gap-3">
                {current.bars.map((bar) => {
                  const pct = Math.max(8, Math.round((bar.value / maxBar) * 100));
                  const over = bar.value > current.targetCalories;
                  return (
                    <div
                      key={bar.label}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="tabular-nums text-[11px] font-medium text-[#636B66]">
                        {bar.value}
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
                    {current.proteinAvg} / 150 g
                  </span>
                </div>
                <ProgressBar
                  value={current.proteinAvg}
                  max={150}
                  color="forest"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1C1F1D]">
                    Carbohydrates
                  </span>
                  <span className="tabular-nums text-[#636B66]">
                    {current.carbsAvg} / 250 g
                  </span>
                </div>
                <ProgressBar value={current.carbsAvg} max={250} color="sage" />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[#1C1F1D]">Fat</span>
                  <span className="tabular-nums text-[#636B66]">
                    {current.fatAvg} / 70 g
                  </span>
                </div>
                <ProgressBar value={current.fatAvg} max={70} color="citrus" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
