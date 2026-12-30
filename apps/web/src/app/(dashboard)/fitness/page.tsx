"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Droplets, Plus, Trash2, ArrowRight } from "lucide-react";
import {
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { CircularProgress } from "@/components/ui/progress";
import { Field } from "@/components/ui/input";
import { createMetricApi, deleteMetricApi, listMetricsApi } from "@/lib/api";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { ContextPhoto } from "@/components/ui/ContextPhoto";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";
const DAILY_TARGET_ML = 2500;
interface WaterRecord {
  id: string;
  value: number;
  time: string;
  date: string;
}
const QUICK_ADD = [
  { ml: 250, label: "Glass", icon: "🥛" },
  { ml: 500, label: "Bottle", icon: "🧴" },
  { ml: 750, label: "Large", icon: "🧺" },
];
const DEFAULT_PAGE_SIZE = 10;
export default function FitnessPage() {
  const { selectedDate } = useSelectedDate();
  const [records, setRecords] = useState<WaterRecord[]>([]);
  const [daily, setDaily] = useState<Array<{ day: string; ml: number }>>([]);
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const initialLoad = useRef(true);
  const [error, setError] = useState("");
  const [customMl, setCustomMl] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );
  const from = Math.min((page - 1) * pageSize + 1, count);
  const to = Math.min(page * pageSize, count);
  const loadWater = useCallback(async () => {
    const isInitial = initialLoad.current;
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const [todayData, weeklyData] = await Promise.all([
        listMetricsApi({
          type: "water",
          date: selectedDate,
          page: String(page),
          page_size: String(pageSize),
        }),
        (async () => {
          const days: Array<{ day: string; ml: number }> = [];
          const promises = [];
          for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const iso = d.toISOString().slice(0, 10);
            promises.push(
              listMetricsApi({
                type: "water",
                date: iso,
                page_size: "100",
              }).then((res) => {
                const sum = res.results.reduce((s, r) => s + r.value, 0);
                days.push({
                  day: new Date(iso).toLocaleDateString("en-US", {
                    weekday: "short",
                    day: "numeric",
                  }),
                  ml: sum,
                });
              }),
            );
          }
          await Promise.all(promises);
          return days;
        })(),
      ]);
      const mapped: WaterRecord[] = todayData.results
        .map((m) => ({
          id: m.id,
          value: m.value,
          time: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          date: m.date,
        }))
        .sort((a, b) => b.time.localeCompare(a.time));
      setRecords(mapped);
      setCount(todayData.count);
      setHasPrevious(!!todayData.previous);
      setHasNext(!!todayData.next);
      setDaily(weeklyData);
    } catch (err: any) {
      setError(err.message || "Failed to load hydration data.");
      setRecords([]);
      setDaily([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      if (isInitial) {
        initialLoad.current = false;
        setLoading(false);
      } else {
        setRefreshing(false);
      }
    }
  }, [selectedDate, page, pageSize]);
  useEffect(() => {
    loadWater();
  }, [loadWater]);
  useEffect(() => {
    setPage(1);
  }, [selectedDate]);
  const consumedMl = useMemo(
    () => records.reduce((sum, r) => sum + r.value, 0),
    [records],
  );
  const remaining = Math.max(0, DAILY_TARGET_ML - consumedMl);
  const pct = Math.min(100, Math.round((consumedMl / DAILY_TARGET_ML) * 100));
  const dailyWithTrend = useMemo(() => {
    const windowSize = 3;
    return daily.map((d, i) => {
      const slice = daily.slice(Math.max(0, i - windowSize + 1), i + 1);
      const avg = slice.reduce((sum, x) => sum + x.ml, 0) / slice.length;
      return { ...d, trend: Number(avg.toFixed(0)) };
    });
  }, [daily]);
  const weekTotal = useMemo(
    () => daily.reduce((sum, d) => sum + d.ml, 0),
    [daily],
  );
  const weekAvg = useMemo(
    () => (daily.length ? Math.round(weekTotal / daily.length) : 0),
    [daily, weekTotal],
  );
  const bestDay = useMemo(() => {
    if (daily.length === 0) return null;
    return daily.reduce((a, b) => (b.ml > a.ml ? b : a));
  }, [daily]);
  const addWater = async (amountMl: number) => {
    try {
      await createMetricApi({
        type: "water",
        value: amountMl,
        unit: "ml",
        date: selectedDate,
      });
      await loadWater();
      toast.success("Hydration updated.");
    } catch (err: any) {
      setError(err.message || "Failed to log water.");
    }
  };
  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(customMl);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    await addWater(parsed);
    setCustomMl("");
  };
  const handleDeleteWater = async (id: string) => {
    try {
      await deleteMetricApi(id);
      await loadWater();
      toast.success("Hydration updated.");
    } catch (err: any) {
      setError(err.message || "Failed to delete water log.");
    }
  };
  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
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
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Hero: circular hydration progress + quick add */}
        <div className="lg:col-span-5 card-style overflow-hidden p-5 flex flex-col items-center relative">
          <div className="absolute inset-0 z-0">
            <ContextPhoto
              src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=1000&auto=format&fit=crop&q=80"
              alt="Clear water ready to drink"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/70 to-brand-navy/40" />
          </div>
          <div className="relative z-10 flex flex-col items-center pt-16 pb-5 px-5 w-full">
            <div className="absolute bottom-4 left-5 text-white">
              <p className="text-sm font-semibold">Water logged today</p>
              <p className="mt-1 tabular-nums text-xs text-white/80">
                {consumedMl.toLocaleString()} ml of
                {DAILY_TARGET_ML.toLocaleString()} ml
              </p>
            </div>
            <CircularProgress
              value={consumedMl}
              max={DAILY_TARGET_ML}
              size={200}
              strokeWidth={14}
              label={`${(consumedMl / 1000).toFixed(2)} L`}
              sublabel={`of ${(DAILY_TARGET_ML / 1000).toFixed(1)} L goal`}
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-cyan)"
            />
            <div className="mt-4 text-center">
              <p className="text-sm text-text-muted">
                {remaining > 0
                  ? `${Math.ceil(remaining / 1000)} L ${remaining} ml remaining`
                  : "Daily goal reached. Great job."}
              </p>
              <p className="text-xs text-text-muted">
                {pct}% of daily target · {records.length} log
                {records.length === 1 ? "" : "s"} today
              </p>
            </div>
            <div className="mt-4 w-full">
              <p className="mb-2 text-xs font-medium text-text-deep">
                Quick add
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_ADD.map((q) => (
                  <button
                    key={q.ml}
                    type="button"
                    onClick={() => addWater(q.ml)}
                    className="flex items-center gap-2 rounded-xl border border-border bg-input px-3 py-2 text-sm font-medium text-text-deep transition-colors hover:bg-brand-blue-soft hover:border-brand-blue"
                  >
                    <span aria-hidden>{q.icon}</span> {q.label}
                    <span className="tabular-nums text-text-muted">
                      {q.ml} ml
                    </span>
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddCustom} className="mt-3 flex gap-2">
                <div className="flex-1">
                  <Field
                    label="Custom amount"
                    type="number"
                    step="50"
                    min="1"
                    value={customMl}
                    onChange={(e) => setCustomMl(e.target.value)}
                    placeholder="ml"
                  />
                </div>
                <Button type="submit" size="lg" className="self-end">
                  <Plus size={15} className="mr-1.5" /> Add
                </Button>
              </form>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Weekly trend */}
          <div className="card-style p-5 flex-1">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Hydration trend</CardTitle>
                <CardDescription>
                  Daily totals for the last 7 days.
                </CardDescription>
              </div>
              <Droplets size={18} className="text-chart-cyan" />
            </div>
            {daily.length === 0 ? (
              <EmptyState
                icon={<Droplets size={20} />}
                title="No hydration data"
                description="Log water to see your daily totals."
              />
            ) : (
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dailyWithTrend}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      strokeOpacity={0.6}
                    />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                      axisLine={false}
                      tickLine={false}
                      width={40}
                    />
                    <RechartsTooltip
                      content={
                        <ChartTooltip
                          formatValue={(v) => `${Number(v).toFixed(0)} ml`}
                        />
                      }
                    />
                    <ReferenceLine
                      y={DAILY_TARGET_ML}
                      stroke="var(--chart-orange)"
                      strokeDasharray="4 4"
                      label={{
                        value: `Goal ${DAILY_TARGET_ML} ml`,
                        position: "insideTopRight",
                        fontSize: 10,
                        fill: "var(--chart-orange)",
                      }}
                    />
                    <Bar dataKey="ml" fill="var(--chart-cyan)" radius={[4, 4, 0, 0]} />
                    <Line
                      type="monotone"
                      dataKey="trend"
                      stroke="var(--chart-purple)"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          {/* Today's log */}
          <div className="card-style p-5">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Today&apos;s log</CardTitle>
                <CardDescription>
                  Water consumed today, newest first.
                </CardDescription>
              </div>
              <Badge>{records.length} entries</Badge>
            </div>
            {refreshing ? (
              <div className="mt-3 divide-y divide-border-soft">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                ))}
              </div>
            ) : records.length === 0 ? (
              <EmptyState
                icon={<Droplets size={20} />}
                title="No water logged today"
                description="Log your first glass to start tracking hydration."
              />
            ) : (
              <>
                <div className="mt-3 divide-y divide-border-soft">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="text-sm text-text-muted tabular-nums">
                        {rec.time}
                      </span>
                      <span className="tabular-nums font-semibold text-text-deep">
                        {rec.value} ml
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete water entry"
                        onClick={() => handleDeleteWater(rec.id)}
                        className="hover:bg-error-soft hover:text-error"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  ))}
                </div>
                {count > 0 && (
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-xs text-text-muted">
                      Showing {from}-{to} of {count}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!hasPrevious || page === 1}
                        onClick={() => setPage(page - 1)}
                        aria-label="Previous page"
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                          !hasPrevious || page === 1
                            ? "border border-border bg-section text-text-muted"
                            : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark"
                        }`}
                      >
                        <ArrowRight size={14} className="-ml-0.5 rotate-180" />
                        Prev
                      </button>
                      <span className="text-xs font-medium text-text-deep">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={!hasNext}
                        onClick={() => setPage(page + 1)}
                        aria-label="Next page"
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                          !hasNext
                            ? "border border-border bg-section text-text-muted"
                            : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark"
                        }`}
                      >
                        Next <ArrowRight size={14} className="ml-0.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {/* Weekly metrics strip */}
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {[
          { label: "This week", value: `${weekTotal} ml`, note: "7-day total" },
          { label: "Daily average", value: `${weekAvg} ml`, note: "per day" },
          {
            label: "Best day",
            value: bestDay ? `${bestDay.ml} ml` : "--",
            note: bestDay ? bestDay.day : "no data",
          },
          {
            label: "Today",
            value: `${consumedMl} ml`,
            note: `${pct}% of goal`,
          },
        ].map((item) => (
          <div key={item.label} className="bg-card px-4 py-3">
            <p className="text-[11px] font-medium text-text-muted">
              {item.label}
            </p>
            <p className="mt-1 font-serif tabular-nums text-lg font-semibold tracking-tight text-text-deep">
              {item.value}
            </p>
            <p className="text-[11px] text-text-muted">{item.note}</p>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-section px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
      {children}
    </span>
  );
}
