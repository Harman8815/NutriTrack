"use client";
import { useState } from "react";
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
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { ContextPhoto } from "@/components/ui/ContextPhoto";
import { useWater } from "@/features/water/hooks/useWater";
import {
  DAILY_TARGET_ML,
  QUICK_ADD,
} from "@/features/water/constants/water";

function BadgeLocal({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-section px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
      {children}
    </span>
  );
}

export default function FitnessPage() {
  const toast = useToast();
  const [customMl, setCustomMl] = useState("");
  const w = useWater();

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(customMl);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    await w.addWater(parsed);
    if (!w.error) {
      toast.success("Hydration updated.");
      setCustomMl("");
    }
  };

  const handleQuickAdd = async (ml: number) => {
    await w.addWater(ml);
    if (!w.error) toast.success("Hydration updated.");
  };

  const handleDelete = async (id: string) => {
    await w.handleDeleteWater(id);
    if (!w.error) toast.success("Hydration updated.");
  };

  if (w.loading) {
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
      {w.error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {w.error}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-12">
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
                {w.consumedMl.toLocaleString()} ml of
                {DAILY_TARGET_ML.toLocaleString()} ml
              </p>
            </div>
            <CircularProgress
              value={w.consumedMl}
              max={DAILY_TARGET_ML}
              size={200}
              strokeWidth={14}
              label={`${(w.consumedMl / 1000).toFixed(2)} L`}
              sublabel={`of ${(DAILY_TARGET_ML / 1000).toFixed(1)} L goal`}
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-cyan)"
            />
            <div className="mt-4 text-center">
              <p className="text-sm text-text-muted">
                {w.remaining > 0
                  ? `${Math.ceil(w.remaining / 1000)} L ${w.remaining} ml remaining`
                  : "Daily goal reached. Great job."}
              </p>
              <p className="text-xs text-text-muted">
                {w.pct}% of daily target · {w.records.length} log
                {w.records.length === 1 ? "" : "s"} today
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
                    onClick={() => handleQuickAdd(q.ml)}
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
            {w.daily.length === 0 ? (
              <EmptyState
                icon={<Droplets size={20} />}
                title="No hydration data"
                description="Log water to see your daily totals."
              />
            ) : (
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={w.dailyWithTrend}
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
          <div className="card-style p-5">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Today&apos;s log</CardTitle>
                <CardDescription>
                  Water consumed today, newest first.
                </CardDescription>
              </div>
              <BadgeLocal>{w.records.length} entries</BadgeLocal>
            </div>
            {w.refreshing ? (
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
            ) : w.records.length === 0 ? (
              <EmptyState
                icon={<Droplets size={20} />}
                title="No water logged today"
                description="Log your first glass to start tracking hydration."
              />
            ) : (
              <>
                <div className="mt-3 divide-y divide-border-soft">
                  {w.records.map((rec) => (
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
                        onClick={() => handleDelete(rec.id)}
                        className="hover:bg-error-soft hover:text-error"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  ))}
                </div>
                {w.count > 0 && (
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-xs text-text-muted">
                      Showing {w.from}-{w.to} of {w.count}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!w.hasPrevious || w.page === 1}
                        onClick={() => w.setPage(w.page - 1)}
                        aria-label="Previous page"
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                          !w.hasPrevious || w.page === 1
                            ? "border border-border bg-section text-text-muted"
                            : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark"
                        }`}
                      >
                        <ArrowRight size={14} className="-ml-0.5 rotate-180" />
                        Prev
                      </button>
                      <span className="text-xs font-medium text-text-deep">
                        Page {w.page} of {w.totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={!w.hasNext}
                        onClick={() => w.setPage(w.page + 1)}
                        aria-label="Next page"
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                          !w.hasNext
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
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {[
          { label: "This week", value: `${w.weekTotal} ml`, note: "7-day total" },
          { label: "Daily average", value: `${w.weekAvg} ml`, note: "per day" },
          {
            label: "Best day",
            value: w.bestDay ? `${w.bestDay.ml} ml` : "--",
            note: w.bestDay ? w.bestDay.day : "no data",
          },
          {
            label: "Today",
            value: `${w.consumedMl} ml`,
            note: `${w.pct}% of goal`,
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
