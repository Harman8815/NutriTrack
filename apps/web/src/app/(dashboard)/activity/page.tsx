"use client";
import { useState } from "react";
import { Activity, Clock, Pencil, Plus, Trash2 } from "lucide-react";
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
import { useActivity } from "@/features/activity/hooks/useActivity";
import { ACTIVITY_GOAL_MINUTES, QUICK_DURATIONS } from "@/features/activity/constants/activity";
import { formatDisplayDate } from "@/features/activity/utils/activity";

export default function ActivityPage() {
  const toast = useToast();
  const [newMinutes, setNewMinutes] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const [editMinutes, setEditMinutes] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const a = useActivity();

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newMinutes);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    await a.addActivity(parsed);
    if (!a.error) {
      toast.success("Activity updated.");
      setNewMinutes("");
    }
  };

  const handleEditActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const parsed = parseFloat(editMinutes);
    if (Number.isNaN(parsed) || parsed <= 0) return;
    await a.handleUpdateActivity(editing.id, parsed, editing.date);
    if (!a.error) {
      toast.success("Activity updated.");
      setEditing(null);
    }
  };

  const handleDeleteActivity = async () => {
    if (!confirmDelete) return;
    await a.handleDeleteActivity(confirmDelete.id);
    if (!a.error) {
      toast.success("Activity updated.");
      setConfirmDelete(null);
    }
  };

  if (a.loading) {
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
      {a.error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {a.error}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 card-style overflow-hidden p-5 flex flex-col items-center relative">
          <div className="absolute inset-0 z-0">
            <ContextPhoto
              src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=1000&auto=format&fit=crop&q=80"
              alt="A runner moving along an outdoor path"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/70 to-brand-navy/40" />
          </div>
          <div className="relative z-10 flex flex-col items-center pt-16 pb-5 px-5 w-full">
            <div className="absolute bottom-4 left-5 text-white">
              <p className="text-sm font-semibold">Movement adds up</p>
              <p className="mt-1 text-xs text-white/75">One session at a time</p>
            </div>
            <CircularProgress
              value={a.totalMinutes}
              max={ACTIVITY_GOAL_MINUTES}
              size={200}
              strokeWidth={14}
              label={`${a.totalMinutes} min`}
              sublabel={`of ${ACTIVITY_GOAL_MINUTES} min goal`}
              trackColor="var(--bg-section)"
              strokeColor="var(--chart-purple)"
            />
            <div className="mt-4 text-center">
              <p className="text-sm text-text-muted">
                {a.remainingGoal > 0
                  ? `${a.remainingGoal} min to reach today's goal`
                  : "Goal reached. Well done."}
              </p>
              <p className="text-xs text-text-muted">
                {a.goalPct}% of daily goal · {a.records.length} log
                {a.records.length === 1 ? "" : "s"} today
              </p>
            </div>
            <div className="mt-4 w-full">
              <p className="mb-2 text-xs font-medium text-text-deep">Quick log duration</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_DURATIONS.map((q) => (
                  <button
                    key={q.minutes}
                    type="button"
                    onClick={() => setNewMinutes(String(q.minutes))}
                    className="flex items-center gap-2 rounded-xl border border-border bg-input px-3 py-2 text-sm font-medium text-text-deep transition-colors hover:bg-chart-purple-soft hover:border-chart-purple"
                  >
                    <Clock size={14} className="text-text-muted" /> {q.label}
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddActivity} className="mt-3 flex gap-2">
                <div className="flex-1">
                  <Field
                    label="Minutes"
                    type="number"
                    step="1"
                    min="1"
                    max="1440"
                    value={newMinutes}
                    onChange={(e) => setNewMinutes(e.target.value)}
                    placeholder="e.g. 30"
                  />
                </div>
                <Button type="submit" size="lg" className="self-end">
                  <Plus size={15} className="mr-1.5" /> Log
                </Button>
              </form>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="card-style p-5 flex-1">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Activity trend</CardTitle>
                <CardDescription>Daily totals for the last 7 days.</CardDescription>
              </div>
              <Activity size={18} className="text-chart-purple" />
            </div>
            {a.daily.length === 0 ? (
              <EmptyState icon={<Activity size={20} />} title="No activity data" description="Log activity to see your weekly totals." />
            ) : (
              <div className="mt-4 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={a.dailyWithTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.6} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} width={40} />
                    <RechartsTooltip content={<ChartTooltip formatValue={(v) => `${Number(v).toFixed(0)} min`} />} />
                    <ReferenceLine y={ACTIVITY_GOAL_MINUTES} stroke="var(--chart-orange)" strokeDasharray="4 4" label={{ value: `Goal ${ACTIVITY_GOAL_MINUTES} min`, position: "insideTopRight", fontSize: 10, fill: "var(--chart-orange)" }} />
                    <Bar dataKey="minutes" fill="var(--chart-purple)" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="trend" stroke="var(--chart-teal)" strokeWidth={2} strokeDasharray="6 4" dot={false} activeDot={{ r: 4 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <div className="card-style p-5">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Today&apos;s log</CardTitle>
                <CardDescription>Activity sessions today, newest first.</CardDescription>
              </div>
              <span className="inline-flex items-center rounded-full border border-border bg-section px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
                {a.records.length} entries
              </span>
            </div>
            {a.records.length === 0 ? (
              <EmptyState icon={<Activity size={20} />} title="No activity recorded yet" description="Log your first activity session to get started." />
            ) : (
              <div className="mt-3 divide-y divide-border-soft">
                {a.records.map((rec: any) => (
                  <div key={rec.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-sm text-text-muted tabular-nums">{formatDisplayDate(rec.date)}</span>
                    <span className="tabular-nums font-semibold text-text-deep">{rec.minutes} min</span>
                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="icon" aria-label="Edit activity record" onClick={() => { setEditing(rec); setEditMinutes(String(rec.minutes)); }}>
                        <Pencil size={15} />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete activity record" onClick={() => setConfirmDelete(rec)} className="hover:bg-error-soft hover:text-error">
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {[
          { label: "This week", value: `${a.weekTotal} min`, note: "7-day total" },
          { label: "Daily average", value: `${a.weekAvg} min`, note: "per day" },
          { label: "Best day", value: a.bestDay ? `${a.bestDay.minutes} min` : "--", note: a.bestDay ? a.bestDay.day : "no data" },
          { label: "Active days", value: `${a.activeDays}/7`, note: "days with activity" },
        ].map((item) => (
          <div key={item.label} className="bg-card px-4 py-3">
            <p className="text-[11px] font-medium text-text-muted">{item.label}</p>
            <p className="mt-1 font-serif tabular-nums text-lg font-semibold tracking-tight text-text-deep">{item.value}</p>
            <p className="text-[11px] text-text-muted">{item.note}</p>
          </div>
        ))}
      </div>
      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center" role="dialog" aria-modal="true">
          <div className="fixed inset-0 z-[99] bg-black/40" onClick={() => setEditing(null)} />
          <div className="relative z-[100] w-full max-w-sm mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold tracking-tight text-text-deep">Edit activity</h2>
            <p className="mt-1 text-xs text-text-muted">Update the duration for {formatDisplayDate(editing.date)}.</p>
            <form onSubmit={handleEditActivity} className="mt-4 space-y-3">
              <Field label="Minutes" type="number" step="1" value={editMinutes} onChange={(e) => setEditMinutes(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {confirmDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center" role="dialog" aria-modal="true">
          <div className="fixed inset-0 z-[99] bg-black/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative z-[100] w-full max-w-sm mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold tracking-tight text-text-deep">Delete activity record</h2>
            <p className="mt-1 text-sm text-text-body">Remove the {confirmDelete.minutes} min entry dated {formatDisplayDate(confirmDelete.date)}? This cannot be undone.</p>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button type="button" variant="destructive" onClick={handleDeleteActivity}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
