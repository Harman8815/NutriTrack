import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Droplets,
  Flame,
  Plus,
  Scale,
  Target,
  Utensils,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CircularProgress, ProgressBar } from "@/components/ui/progress";

const DAILY_CALORIES = {
  consumed: 1680,
  target: 2200,
};

const MACROS = [
  {
    name: "Protein",
    consumed: 118,
    target: 150,
    unit: "g",
    color: "forest" as const,
  },
  {
    name: "Carbohydrates",
    consumed: 185,
    target: 250,
    unit: "g",
    color: "sage" as const,
  },
  {
    name: "Fat",
    consumed: 52,
    target: 70,
    unit: "g",
    color: "citrus" as const,
  },
];

const MEAL_GROUPS = [
  {
    type: "Breakfast",
    time: "08:15 AM",
    calories: 420,
    items: [
      { name: "Steel-cut oatmeal with berries", qty: "1 bowl (240g)", cal: 280 },
      { name: "Greek yogurt, plain", qty: "120g", cal: 140 },
    ],
  },
  {
    type: "Lunch",
    time: "12:45 PM",
    calories: 640,
    items: [
      { name: "Grilled chicken & quinoa bowl", qty: "350g", cal: 510 },
      { name: "Mixed greens with olive oil", qty: "100g", cal: 130 },
    ],
  },
  {
    type: "Dinner",
    time: "07:00 PM",
    calories: 460,
    items: [
      { name: "Baked salmon & steamed broccoli", qty: "280g", cal: 460 },
    ],
  },
  {
    type: "Snacks",
    time: "03:30 PM",
    calories: 160,
    items: [{ name: "Almonds & honeycrisp apple", qty: "1 serving", cal: 160 }],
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
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E1D8] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#52796F]">
            {todayLabel}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1C1F1D]">
            Good evening, welcome back
          </h1>
          <p className="mt-1 text-sm text-[#636B66]">
            You have{" "}
            <span className="tabular-nums font-medium text-[#1B4332]">
              {remaining.toLocaleString()} kcal
            </span>{" "}
            remaining in your daily budget.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/foods"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-3.5 py-2 text-sm font-medium text-[#1C1F1D] transition-colors hover:bg-[#F4F1EA]"
          >
            Browse Foods
          </Link>
          <Link
            href="/nutrition"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143326]"
          >
            <Plus size={16} />
            Log Meal
          </Link>
        </div>
      </section>

      {/* Main Grid: Daily Nutrition Overview + Compact Widgets */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Nutrition Overview */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Daily Nutrition Overview</CardTitle>
              <CardDescription>
                Calorie budget and macronutrient targets for today
              </CardDescription>
            </div>
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
            >
              View log <ArrowRight size={13} />
            </Link>
          </CardHeader>

          <CardContent className="grid gap-6 sm:grid-cols-12 sm:items-center">
            <div className="flex flex-col items-center justify-center sm:col-span-5">
              <CircularProgress
                value={DAILY_CALORIES.consumed}
                max={DAILY_CALORIES.target}
                size={148}
                strokeWidth={11}
                label={DAILY_CALORIES.consumed.toLocaleString()}
                sublabel="kcal eaten"
              />
              <div className="mt-4 grid w-full grid-cols-2 gap-2 rounded-lg bg-[#FAF8F5] p-3 text-center">
                <div>
                  <p className="text-[11px] font-medium text-[#636B66]">Target</p>
                  <p className="tabular-nums text-sm font-semibold text-[#1C1F1D]">
                    {DAILY_CALORIES.target.toLocaleString()}
                  </p>
                </div>
                <div className="border-l border-[#E5E1D8]">
                  <p className="text-[11px] font-medium text-[#636B66]">
                    Remaining
                  </p>
                  <p className="tabular-nums text-sm font-semibold text-[#1B4332]">
                    {remaining.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:col-span-7">
              {MACROS.map((macro) => {
                const pct = Math.round((macro.consumed / macro.target) * 100);
                return (
                  <div key={macro.name} className="space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-medium text-[#1C1F1D]">
                        {macro.name}
                      </span>
                      <span className="tabular-nums text-xs text-[#636B66]">
                        <strong className="font-semibold text-[#1C1F1D]">
                          {macro.consumed}
                        </strong>{" "}
                        / {macro.target} {macro.unit} ({pct}%)
                      </span>
                    </div>
                    <ProgressBar
                      value={macro.consumed}
                      max={macro.target}
                      color={macro.color}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Compact Status Widgets */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
          <Card>
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#636B66]">
                  Water Intake
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F0EB] text-[#1B4332]">
                  <Droplets size={16} />
                </div>
              </div>
              <div className="my-3">
                <p className="tabular-nums text-2xl font-semibold text-[#1C1F1D]">
                  2.1 <span className="text-sm font-normal text-[#636B66]">L</span>
                </p>
                <p className="mt-0.5 text-xs text-[#636B66]">of 2.5 L daily goal</p>
              </div>
              <ProgressBar value={2.1} max={2.5} color="sage" size="sm" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#636B66]">
                  Current Weight
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F1EA] text-[#1C1F1D]">
                  <Scale size={16} />
                </div>
              </div>
              <div className="my-3">
                <p className="tabular-nums text-2xl font-semibold text-[#1C1F1D]">
                  74.2{" "}
                  <span className="text-sm font-normal text-[#636B66]">kg</span>
                </p>
                <p className="mt-0.5 text-xs text-[#52796F]">
                  -0.4 kg from last week
                </p>
              </div>
              <Link
                href="/health"
                className="text-xs font-medium text-[#1B4332] hover:underline"
              >
                Update weight →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#636B66]">
                  Recent Activity
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2F6D8] text-[#1B4332]">
                  <Activity size={16} />
                </div>
              </div>
              <div className="my-3">
                <p className="tabular-nums text-2xl font-semibold text-[#1C1F1D]">
                  45{" "}
                  <span className="text-sm font-normal text-[#636B66]">min</span>
                </p>
                <p className="mt-0.5 text-xs text-[#636B66]">
                  Brisk walk · 240 kcal
                </p>
              </div>
              <Link
                href="/activity"
                className="text-xs font-medium text-[#1B4332] hover:underline"
              >
                View activity →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#636B66]">
                  Health Goals
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F0EB] text-[#1B4332]">
                  <Target size={16} />
                </div>
              </div>
              <div className="my-3">
                <p className="tabular-nums text-2xl font-semibold text-[#1C1F1D]">
                  3 / 4
                </p>
                <p className="mt-0.5 text-xs text-[#636B66]">
                  Weekly targets on track
                </p>
              </div>
              <Link
                href="/goals"
                className="text-xs font-medium text-[#1B4332] hover:underline"
              >
                Manage goals →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Meal Summary & Weekly Calorie Trend */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Meal Summary */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Today&apos;s Meals</CardTitle>
              <CardDescription>
                Grouped by meal period with calorie totals
              </CardDescription>
            </div>
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#1C1F1D] hover:bg-[#F4F1EA]"
            >
              <Plus size={14} /> Add item
            </Link>
          </CardHeader>

          <CardContent className="divide-y divide-[#F4F1EA] p-0">
            {MEAL_GROUPS.map((group) => (
              <div key={group.type} className="px-5 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#E8F0EB] text-[#1B4332]">
                      <Utensils size={14} />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#1C1F1D]">
                        {group.type}
                      </h4>
                      <p className="text-[11px] text-[#8C948E]">{group.time}</p>
                    </div>
                  </div>
                  <span className="tabular-nums text-sm font-semibold text-[#1C1F1D]">
                    {group.calories} kcal
                  </span>
                </div>

                <ul className="mt-2.5 space-y-1.5 pl-9">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between text-xs text-[#636B66]"
                    >
                      <span>
                        {item.name}{" "}
                        <span className="text-[#8C948E]">· {item.qty}</span>
                      </span>
                      <span className="tabular-nums font-medium text-[#1C1F1D]">
                        {item.cal} kcal
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Weekly Calorie Trend */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Weekly Calorie Trend</CardTitle>
              <CardDescription>
                Daily intake compared to 2,200 kcal target
              </CardDescription>
            </div>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
            >
              Analytics <ArrowRight size={13} />
            </Link>
          </CardHeader>

          <CardContent>
            <div className="mt-2 flex h-52 items-end justify-between gap-3">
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
                    <span className="tabular-nums text-[10px] font-medium text-[#636B66]">
                      {item.calories}
                    </span>
                    <div className="flex h-36 w-full items-end rounded-md bg-[#FAF8F5] p-1">
                      <div
                        className={`w-full rounded-sm transition-all ${
                          overTarget ? "bg-[#C88A2B]" : "bg-[#1B4332]"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#636B66]">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-lg bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#636B66]">
              <span className="flex items-center gap-1.5">
                <Flame size={14} className="text-[#1B4332]" />
                7-day average
              </span>
              <span className="tabular-nums font-semibold text-[#1C1F1D]">
                2,016 kcal / day
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
