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

function formatDisplayDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function HealthPage() {
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [newWeight, setNewWeight] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(100);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("30d");
  const [targetWeight, setTargetWeight] = useState<number | null>(null);
  const [editing, setEditing] = useState<WeightRecord | null>(null);
  const [editValue, setEditValue] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<WeightRecord | null>(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );

  const loadWeights = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, profile] = await Promise.all([
        listMetricsApi({ type: "weight", page: String(page), page_size: String(pageSize) }),
        getProfileApi(),
      ]);
      const metrics = data.results;
      const mapped: WeightRecord[] = metrics
        .map((m) => ({ id: m.id, date: m.date, weight: m.value }))
        .sort((a, b) => b.date.localeCompare(a.date));
      setRecords(mapped);
      setCount(data.count);
      setHasPrevious(!!data.previous);
      setHasNext(!!data.next);
      if (profile?.targetWeight) setTargetWeight(profile.targetWeight);
    } catch (err: any) {
      setError(err.message || "Failed to load weight history.");
      setRecords([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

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

  const latest = records[0]?.weight;

  const chartRecords = useMemo(() => {
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return [...records]
      .filter((r) => r.date >= cutoffIso)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [records, period]);

  const chartData = useMemo(() => {
    return chartRecords.map((r) => ({
      date: new Date(r.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      weight: Number(r.weight.toFixed(1)),
    }));
  }, [chartRecords]);

  const weekChange = useMemo(() => {
    if (records.length < 2) return null;
    const latest = records[0];
    const oldestInWindow = records.find((r) => r.date < latest.date);
    if (!oldestInWindow) return null;
    return Number((latest.weight - oldestInWindow.weight).toFixed(1));
  }, [records]);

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
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 card-style p-5">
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
                <p className="text-xs font-semibold">Target {targetWeight.toFixed(1)} kg</p>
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

          {weekChange !== null && (
            <div className="mt-3 flex items-center gap-1.5 text-xs">
              {weekChange <= 0 ? (
                <>
                  <TrendingDown size={14} className="text-positive" />
                  <span className="font-medium text-text-deep">
                    {weekChange.toFixed(1)} kg
                  </span>
                  <span className="text-text-muted">vs. previous record</span>
                </>
              ) : (
                <>
                  <TrendingUp size={14} className="text-chart-orange" />
                  <span className="font-medium text-text-deep">
                    +{weekChange.toFixed(1)} kg
                  </span>
                  <span className="text-text-muted">vs. previous record</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 card-style p-5">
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
      </div>

      {/* Chart */}
      <div className="mt-4 card-style p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Weight trend</CardTitle>
            <CardDescription>
              Your recorded measurements over time.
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
                data={chartData}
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
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* History */}
      <div className="mt-4 card-style overflow-hidden">
        <div className="border-b border-border-soft px-5 py-4">
          <CardTitle>Weight history</CardTitle>
          <CardDescription>
            Recent measurements. Select a record to edit it.
          </CardDescription>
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
                className="flex items-center justify-between gap-3 px-5 py-3"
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
              pageSize={pageSize}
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
