"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CalorieChart } from "@/components/analytics/CalorieChart";
import { DayLedger } from "@/components/analytics/DayLedger";
import { MacroMix } from "@/components/analytics/MacroMix";
import { PeriodSummary } from "@/components/analytics/PeriodSummary";
import {
  addDaysISO,
  buildDayPoints,
  buildInsight,
  buildMacroMix,
  buildRangeDates,
  buildSummaryRows,
  emptyGoals,
  formatLongDate,
  formatMediumDate,
  goalsFromSummary,
  todayISO,
  type Goals,
} from "@/components/analytics/analytics-utils";
import type { DayPoint, Range } from "@/components/analytics/types";
import {
  getDailySummaryApi,
  getGoalsApi,
  type DailySummaryResponse,
} from "@/lib/api";

const RANGES: Array<{ value: Range; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

function formatDateRange(endIso: string, range: Range): string {
  if (range === "daily") return formatMediumDate(endIso);
  const start = addDaysISO(endIso, range === "weekly" ? -6 : -29);
  return `${formatMediumDate(start)}–${formatMediumDate(endIso)}, ${endIso.slice(
    0,
    4,
  )}`;
}

function toGoals(fetched: {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}): Goals {
  return {
    calories: fetched.calories || 0,
    protein: fetched.protein || 0,
    carbs: fetched.carbs || 0,
    fat: fetched.fat || 0,
  };
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("weekly");
  const [endISO, setEndISO] = useState<string>(todayISO);
  const [days, setDays] = useState<DayPoint[]>([]);
  const [goals, setGoals] = useState<Goals>(emptyGoals());
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");
  const [partialDates, setPartialDates] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  const requestId = useRef(0);
  const hasLoaded = useRef(false);
  const today = todayISO();

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    if (!hasLoaded.current) setStatus("loading");
    else setIsRefreshing(true);
    setError("");

    const dayCount = range === "daily" ? 14 : range === "weekly" ? 7 : 30;
    const dates = buildRangeDates(endISO, dayCount);

    try {
      const results = await Promise.all(
        dates.map(async (date) => {
          try {
            return { date, summary: await getDailySummaryApi(date) };
          } catch {
            return { date, summary: null };
          }
        }),
      );

      if (id !== requestId.current) return;

      const byDate = new Map<string, DailySummaryResponse>();
      const failures: string[] = [];
      for (const result of results) {
        if (result.summary) byDate.set(result.date, result.summary);
        else failures.push(result.date);
      }

      setDays(buildDayPoints(dates.map((date) => byDate.get(date) ?? null), dates));
      setPartialDates(failures);

      try {
        const fetchedGoals = await getGoalsApi();
        if (id === requestId.current) {
          const nextGoals = toGoals(fetchedGoals);
          setGoals(nextGoals);
        }
      } catch {
        if (id === requestId.current) {
          const fallback = results.find(
            (result) => result.summary !== null,
          );
          setGoals(fallback?.summary ? goalsFromSummary(fallback.summary) : emptyGoals());
        }
      }

      if (byDate.size === 0) {
        setError("Couldn't load nutrition data for this period. Check your connection and try again.");
        setStatus("error");
      } else {
        setStatus("ready");
      }

      hasLoaded.current = true;
    } catch (err) {
      if (id === requestId.current) {
        setError(err instanceof Error ? err.message : "Failed to load analytics.");
        setStatus("error");
      }
    } finally {
      if (id === requestId.current) setIsRefreshing(false);
    }
  }, [endISO, range]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData = useMemo(
    () =>
      days.map((day) => ({
        iso: day.iso,
        calories: day.calories,
        protein: day.protein,
        carbs: day.carbs,
        fat: day.fat,
        isSelected: day.iso === endISO,
      })),
    [days, endISO],
  );

  const ledgerDays = useMemo(
    () => (range === "daily" ? days.slice(-7) : days),
    [days, range],
  );

  const summaryRows = useMemo(
    () => buildSummaryRows(days, range, endISO, goals),
    [days, range, endISO, goals],
  );

  const macroMix = useMemo(
    () => buildMacroMix(days, range, endISO),
    [days, range, endISO],
  );

  const insight = useMemo(
    () => buildInsight(days, range, endISO, goals),
    [days, range, endISO, goals],
  );

  const maxCalories = useMemo(() => {
    const dayMax = days.reduce(
      (max, day) => Math.max(max, day.calories ?? 0),
      0,
    );
    return Math.max(goals.calories, dayMax);
  }, [days, goals.calories]);

  const periodStep = range === "daily" ? 1 : range === "weekly" ? 7 : 30;
  const rangeNoun = range === "daily" ? "day" : range === "weekly" ? "week" : "month";

  const shift = (direction: 1 | -1) => {
    setEndISO(addDaysISO(endISO, direction * periodStep));
  };

  const headline =
    range === "daily"
      ? endISO === today
        ? "Today, counted."
        : "This day, counted."
      : range === "weekly"
        ? "Seven days, counted."
        : "Thirty days, counted.";

  const rangeLabel =
    range === "daily" ? "Daily view" : range === "weekly" ? "Weekly view" : "Monthly view";

  const summaryTitle =
    range === "daily"
      ? endISO === today
        ? "Today's summary"
        : "This day's summary"
      : range === "weekly"
        ? "Weekly summary"
        : "Monthly summary";

  const summaryBasis =
    range === "daily"
      ? `Values for ${formatLongDate(endISO)}`
      : `Averages for ${formatDateRange(endISO, range)}`;

  const macroBasis =
    range === "daily"
      ? endISO === today
        ? "Today"
        : "This day"
      : "Average day";

  const footnote =
    range === "daily"
      ? "Values are for the selected day. Macro calories use 4/4/9 per gram."
      : "Averages use days with available data. Macro calories use 4/4/9 per gram.";

  const chartLabel =
    range === "daily"
      ? "Last 14 days"
      : range === "weekly"
        ? "This week"
        : "Last 30 days";

  const ledgerLabel =
    range === "daily" ? "Last 7 days" : `${range === "weekly" ? "7" : "30"} days`;

  if (status === "loading") {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-paper -mx-4 -mt-6 -mb-6 sm:-mx-6 sm:-mt-6 sm:-mb-6 lg:-mx-8 lg:-mt-8 lg:-mb-8">
        <div className="border-b border-line bg-paper">
          <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <div className="h-8 w-[220px] animate-pulse rounded-[2px] bg-paper-deep" />
            <div className="h-8 w-[320px] animate-pulse rounded-[2px] bg-paper-deep" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mt-6 h-[340px] animate-pulse bg-forest-deep lg:h-[400px]" />
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="h-[320px] animate-pulse bg-paper-deep lg:col-span-8" />
            <div className="h-[320px] animate-pulse bg-paper-deep lg:col-span-4" />
          </div>
          <div className="mt-12 space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse bg-paper-deep"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-paper -mx-4 -mt-6 -mb-6 sm:-mx-6 sm:-mt-6 sm:-mb-6 lg:-mx-8 lg:-mt-8 lg:-mb-8">
        <div className="border-b border-line bg-paper">
          <div className="mx-auto w-full max-w-[1240px] px-4 py-3 sm:px-6 lg:px-8">
            <div className="h-8 w-[220px] animate-pulse rounded-[2px] bg-paper-deep" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-xl border-l-2 border-clay bg-surface p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-clay-ink">
              Data unavailable
            </p>
            <h1 className="mt-2 font-editorial text-3xl leading-tight text-ink">
              We couldn&apos;t load this period.
            </h1>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              {error || "The nutrition service is unavailable. Try again in a moment."}
            </p>
            <button
              type="button"
              onClick={load}
              className="mt-5 inline-flex items-center gap-2 rounded-[2px] bg-forest px-4 py-2 text-[13px] font-semibold text-cream transition-colors hover:bg-forest-soft"
            >
              <Plus size={14} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-paper -mx-4 -mt-6 -mb-6 sm:-mx-6 sm:-mt-6 sm:-mb-6 lg:-mx-8 lg:-mt-8 lg:-mb-8">
      <div className="border-b border-line bg-paper">
        <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex overflow-hidden rounded-[2px] border border-line bg-surface"
          >
            {RANGES.map((item) => {
              const active = range === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRange(item.value)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-forest text-cream"
                      : "text-ink-soft hover:bg-paper-deep"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-[11px] text-muted">
              As of
              <input
                type="date"
                max={today}
                value={endISO}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value) setEndISO(value > today ? today : value);
                }}
                className="h-8 rounded-[2px] border border-line bg-surface px-2 text-[12px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-forest"
              />
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shift(-1)}
                aria-label={`Previous ${rangeNoun}`}
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-line bg-surface text-ink-soft transition-colors hover:bg-paper-deep"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => shift(1)}
                disabled={endISO >= today}
                aria-label={`Next ${rangeNoun}`}
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-line bg-surface text-ink-soft transition-colors hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={14} />
              </button>
            </div>
            {isRefreshing ? (
              <span role="status" className="text-[11px] text-muted">
                Updating
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {partialDates.length > 0 ? (
        <div className="border-b border-line bg-paper-deep">
          <div className="mx-auto w-full max-w-[1240px] px-4 py-2 sm:px-6 lg:px-8">
            <p className="text-[11px] text-ink-soft">
              {partialDates.length}{" "}
              {partialDates.length === 1 ? "day could" : "days could"} not be
              loaded and are excluded from averages.{" "}
              <button
                type="button"
                onClick={load}
                className="font-medium text-forest underline underline-offset-2"
              >
                Retry
              </button>
            </p>
          </div>
        </div>
      ) : null}

      <section className="bg-forest-deep text-cream">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-cream/65">
                <span>{rangeLabel}</span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-cream/30"
                />
                <span>{formatDateRange(endISO, range)}</span>
              </div>

              <h1 className="mt-4 font-editorial text-[2.65rem] leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.2rem]">
                {headline}
              </h1>

              <p className="mt-5 max-w-[52ch] text-[14px] leading-relaxed text-cream/75 sm:text-base">
                {insight}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href={`/nutrition?date=${endISO}`}
                  className="inline-flex items-center gap-2 rounded-[2px] bg-cream px-4 py-2.5 text-[13px] font-semibold text-forest-deep transition-colors hover:bg-white"
                >
                  <Plus size={14} />
                  Log a meal
                </Link>
                <Link
                  href="/goals"
                  className="text-[13px] font-medium text-cream/75 underline underline-offset-4 transition-colors hover:text-cream"
                >
                  Review goals
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <MacroMix mix={macroMix} basis={macroBasis} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 pb-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-20">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl leading-tight tracking-[-0.02em] text-ink sm:text-[1.75rem]">
                  Calorie trend
                </h2>
                <p className="mt-1 text-[13px] text-muted">
                  {chartLabel} · daily intake against your goal.
                </p>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-muted">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2 w-2 bg-forest" />
                  Intake
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-0 border-t border-dashed border-ink/40"
                  />
                  Target
                </span>
              </div>
            </div>

            <div className="mt-2">
              <CalorieChart
                data={chartData}
                goal={goals.calories}
                height={isDesktop ? 320 : 240}
                onSelect={(iso) => {
                  setRange("daily");
                  setEndISO(iso);
                }}
              />
            </div>
          </div>

          <div className="min-w-0 border-t border-line pt-8 lg:col-span-4 lg:border-l lg:border-line lg:border-t-0 lg:pl-8 lg:pt-0">
            <PeriodSummary
              rows={summaryRows}
              title={summaryTitle}
              basis={summaryBasis}
              footnote={footnote}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 pb-20 sm:px-6 lg:px-8">
        <DayLedger
          days={ledgerDays}
          selectedISO={endISO}
          goals={goals}
          maxCalories={maxCalories}
          label={ledgerLabel}
          onSelect={(iso) => {
            setRange("daily");
            setEndISO(iso);
          }}
          onRetry={load}
          hasPartial={partialDates.length > 0}
        />
      </section>
    </div>
  );
}