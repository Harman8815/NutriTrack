"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Pencil,
  Plus,
  Scale,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  LineChart,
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
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Field } from "@/components/ui/input";
import {
  createMetricApi,
  deleteMetricApi,
  listMetricsApi,
  updateMetricApi,
  getProfileApi,
} from "@/lib/api";
import { ChartTooltip } from "@/components/ui/chart-tooltip";

interface WeightRecord {
  id: string;
  date: string;
  weight: number;
}

const PERIODS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
] as const;

const PAGE_SIZE = 10;

const BMI_CATEGORIES = [
  { max: 18.5, label: "Underweight" },
  { max: 25, label: "Healthy" },
  { max: 30, label: "Overweight" },
  { max: Infinity, label: "Obese" },
];

function bmiCategory(bmi: number): string {
  const found = BMI_CATEGORIES.find((c) => bmi < c.max);
  return found ? found.label : "Obese";
}

function formatDisplayDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function HumanFigure() {
  return (
    <svg
      viewBox="0 0 200 420"
      fill="none"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <circle cx="100" cy="64" r="40" fill="currentColor" />
      <path
        d="M100 110v120c0 22-18 40-40 40h80c-22 0-40-18-40-40z"
        fill="currentColor"
      />
      <path
        d="M78 300l-26 110M122 300l26 110M70 210h60"
        stroke="currentColor"
        strokeWidth="34"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HealthPage() {
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [allRecords, setAllRecords] = useState<WeightRecord[]>([]);
  const [newWeight, setNewWeight] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("30d");
  const [targetWeight, setTargetWeight] = useState<number | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [editing, setEditing] = useState<WeightRecord | null>(null);
  const [editValue, setEditValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<WeightRecord | null>(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / PAGE_SIZE)),
    [count],
  );

  const loadWeights = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [pageData, allData, profile] = await Promise.all([
        listMetricsApi({
          type: "weight",
          page: String(page),
          page_size: String(PAGE_SIZE),
        }),
        listMetricsApi({ type: "weight", page_size: "100" }),
        getProfileApi(),
      ]);

      const map = (list: any[]): WeightRecord[] =>
        list.map((m) => ({ id: m.id, date: m.date, weight: m.value }));

      setRecords(map(pageData.results).sort((a, b) => b.date.localeCompare(a.date)));
      setAllRecords(map(allData.results).sort((a, b) => b.date.localeCompare(a.date)));
      setCount(pageData.count);
      setHasPrevious(!!pageData.previous);
      setHasNext(!!pageData.next);

      if (profile?.targetWeight) setTargetWeight(profile.targetWeight);
      if (profile?.height) setHeightCm(profile.height);
    } catch (err: any) {
      setError(err.message || "Failed to load weight history.");
      setRecords([]);
      setAllRecords([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadWeights();
  }, [loadWeights]);

  const handleAddWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newWeight);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    setError("");
    try {
      await createMetricApi({
        type: "weight",
        value: parsed,
        unit: "kg",
        date: new Date().toISOString().slice(0, 10),
      });
      setNewWeight("");
      await loadWeights();
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to log weight.");
    }
  };

  const handleEditWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const parsed = parseFloat(editValue);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    setError("");
    try {
      await updateMetricApi(editing.id, {
        value: parsed,
        date: editing.date,
      });
      setEditing(null);
      await loadWeights();
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to update weight.");
    }
  };

  const handleDeleteWeight = async () => {
    if (!confirmDelete) return;
    try {
      await deleteMetricApi(confirmDelete.id);
      setConfirmDelete(null);
      await loadWeights();
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to delete weight record.");
    }
  };

  const latest = allRecords[0]?.weight;

  const chartRecords = useMemo(() => {
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return allRecords
      .filter((r) => r.date >= cutoffIso)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [allRecords, period]);

  const chartData = useMemo(() => {
    return chartRecords.map((r) => ({
      iso: r.date,
      date: new Date(r.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      weight: Number(r.weight.toFixed(1)),
    }));
  }, [chartRecords]);

  const trendData = useMemo(() => {
    const windowSize = 7;
    return chartData.map((d, i) => {
      const slice = chartData.slice(Math.max(0, i - windowSize + 1), i + 1);
      const avg =
        slice.reduce((sum, x) => sum + x.weight, 0) / slice.length;
      return { ...d, trend: Number(avg.toFixed(1)) };
    });
  }, [chartData]);

  const bmi = useMemo(() => {
    if (latest == null || !heightCm) return null;
    const heightM = heightCm / 100;
    return Number((latest / (heightM * heightM)).toFixed(1));
  }, [latest, heightCm]);

  const healthyRange = useMemo(() => {
    if (!heightCm) return null;
    const heightM = heightCm / 100;
    return {
      low: Number((18.5 * heightM * heightM).toFixed(1)),
      high: Number((24.9 * heightM * heightM).toFixed(1)),
    };
  }, [heightCm]);

  const periodChange = useMemo(() => {
    if (chartData.length < 2) return null;
    return Number(
      (chartData[chartData.length - 1].weight - chartData[0].weight).toFixed(1),
    );
  }, [chartData]);

  const bmiValue = bmi != null ? bmi.toFixed(1) : "--";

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

      {/* Hero: current weight + target + change, with quick entry */}
      <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-5 lg:row-span-1">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 text-chart-teal/10">
          <HumanFigure />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 text-text-muted">
            <Scale size={16} className="text-chart-teal" />
            <p className="text-sm font-medium">Current weight</p>
          </div>
          <p className="font-serif tabular-nums mt-3 text-4xl font-semibold tracking-tight text-text-deep">
            {latest != null ? latest.toFixed(1) : "--"}
            <span className="ml-1 font-sans text-sm font-normal text-text-muted">
              kg
            </span>
          </p>

          {targetWeight != null ? (
            <div className="mt-4 rounded-xl bg-positive-soft px-3 py-2.5">
              <div className="flex items-center gap-2 text-positive">
                <Target size={14} />
                <p className="text-xs font-semibold">
                  Target {targetWeight.toFixed(1)} kg
                </p>
              </div>
              <p className="mt-1 text-xs text-text-body">
                {latest != null
                  ? Number((latest - targetWeight).toFixed(1)) <= 0
                    ? "You are at or below target."
                    : `${Math.abs(latest - targetWeight).toFixed(1)} kg to go.`
                  : ""}
              </p>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-section px-3 py-2.5 text-xs text-text-muted">
              <Target size={14} />
              <p>Set a target weight in your profile to see progress.</p>
            </div>
          )}

          {periodChange !== null && (
            <div className="mt-3 flex items-center gap-1.5 text-xs">
              {periodChange <= 0 ? (
                <>
                  <TrendingDown size={14} className="text-positive" />
                  <span className="font-medium text-text-deep">
                    {periodChange.toFixed(1)} kg
                  </span>
                  <span className="text-text-muted">
                    over the selected period
                  </span>
                </>
              ) : (
                <>
                  <TrendingUp size={14} className="text-chart-orange" />
                  <span className="font-medium text-text-deep">
                    +{periodChange.toFixed(1)} kg
                  </span>
                  <span className="text-text-muted">
                    over the selected period
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card-style relative overflow-hidden p-5 lg:col-span-7">
        <form onSubmit={handleAddWeight} className="flex items-end gap-2.5">
          <div className="flex-1">
            <Field
              label="New weight"
              type="number"
              step="0.1"
              min="20"
              max="300"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="e.g. 74.0"
              helperText="Log your latest measurement in kilograms."
            />
          </div>
          <Button type="submit" size="lg" className="mb-0.5">
            <Plus size={15} className="mr-1.5" />
            Log weight
          </Button>
        </form>
      </div>

      {/* Metrics strip */}
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {[
          {
            label: "BMI",
            value: bmiValue,
            note: bmi != null && heightCm ? bmiCategory(bmi) : "Add height",
          },
          {
            label: "Healthy range",
            value:
              healthyRange != null
                ? `${healthyRange.low}–${healthyRange.high}`
                : "--",
            note: "kg for your height",
          },
          {
            label: "vs target",
            value:
              targetWeight != null && latest != null
                ? `${latest - targetWeight > 0 ? "+" : ""}${(
                    latest - targetWeight
                  ).toFixed(1)} kg`
                : "--",
            note: targetWeight != null ? "current − target" : "no target",
          },
          {
            label: "Records",
            value: String(count),
            note: "total logged",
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

      {/* Chart */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="pointer-events-none absolute -left-10 bottom-0 h-64 w-64 text-chart-cyan/10">
          <HumanFigure />
        </div>
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Weight trend</CardTitle>
              <CardDescription>
                Your recorded measurements over time, with a 7-day trend line.
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={15} className="text-text-muted" />
              <div className="flex items-center rounded-xl border border-border bg-section p-1">
                {PERIODS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPeriod(p.value)}
                    aria-pressed={period === p.value}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      period === p.value
                        ? "bg-card text-text-deep shadow-sm"
                        : "text-text-muted hover:text-text-deep"
                    }`}
                  >
                    {p.label.replace("Last ", "")}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {chartData.length === 0 ? (
            <EmptyState
              icon={<Scale size={20} />}
              title="No weight data in this range"
              description="Log a weight to start your trend, or try a wider date range."
            />
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    strokeOpacity={0.6}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={18}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <RechartsTooltip
                    content={
                      <ChartTooltip
                        formatValue={(v) => `${Number(v).toFixed(1)} kg`}
                      />
                    }
                  />
                  {targetWeight != null && (
                    <ReferenceLine
                      y={targetWeight}
                      stroke="var(--chart-orange)"
                      strokeDasharray="4 4"
                      label={{
                        value: `Target ${targetWeight.toFixed(1)} kg`,
                        position: "insideBottomLeft",
                        fontSize: 10,
                        fill: "var(--chart-orange)",
                      }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="var(--chart-teal)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "var(--chart-teal)", stroke: "var(--bg-card)" }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="trend"
                    stroke="var(--chart-orange)"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
          <div>
            <CardTitle>Weight history</CardTitle>
            <CardDescription>
              Recent measurements. Select a record to edit it.
            </CardDescription>
          </div>
          <span className="rounded-full border border-border bg-section px-2.5 py-1 text-[11px] font-semibold text-text-muted">
            {count} total
          </span>
        </div>
        <div className="divide-y divide-border-soft">
          {records.length === 0 ? (
            <div className="px-5 py-10">
              <EmptyState
                icon={<Scale size={20} />}
                title="No weight history"
                description="Your weight measurements will appear here once you log them."
              />
            </div>
          ) : (
            records.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 px-5 py-2.5"
              >
                <span className="text-sm text-text-muted tabular-nums">
                  {formatDisplayDate(rec.date)}
                </span>
                <span className="tabular-nums font-semibold text-text-deep">
                  {rec.weight.toFixed(1)} kg
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit weight record"
                    onClick={() => {
                      setEditing(rec);
                      setEditValue(rec.weight.toFixed(1));
                    }}
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete weight record"
                    onClick={() => setConfirmDelete(rec)}
                    className="hover:bg-error-soft hover:text-error"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        {count > 0 && (
          <div className="border-t border-border-soft px-5">
            <Pagination
              page={page}
              totalPages={totalPages}
              count={count}
              pageSize={PAGE_SIZE}
              hasPrevious={hasPrevious}
              hasNext={hasNext}
              onChange={setPage}
            />
          </div>
        )}
      </div>

      <Toast
        open={toastOpen}
        message="Weight entry updated."
        onClose={() => setToastOpen(false)}
      />

      {editing && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 z-[99] bg-black/40"
            onClick={() => setEditing(null)}
          />
          <div className="relative z-[100] w-full max-w-sm mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold tracking-tight text-text-deep">
              Edit weight
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Update the measurement for {formatDisplayDate(editing.date)}.
            </p>
            <form onSubmit={handleEditWeight} className="mt-4 space-y-3">
              <Field
                label="Weight"
                type="number"
                step="0.1"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save weight</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 z-[99] bg-black/40"
            onClick={() => setConfirmDelete(null)}
          />
          <div className="relative z-[100] w-full max-w-sm mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold tracking-tight text-text-deep">
              Delete weight record
            </h2>
            <p className="mt-1 text-sm text-text-body">
              Remove the {confirmDelete.weight.toFixed(1)} kg entry dated{" "}
              {formatDisplayDate(confirmDelete.date)}? This cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteWeight}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
