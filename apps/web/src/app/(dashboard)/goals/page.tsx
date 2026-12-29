"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Target,
  Flame,
  Zap,
  Activity,
  Scale,
  Droplets,
  ArrowRight,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { CircularProgress } from "@/components/ui/progress";
import { ProgressBar } from "@/components/ui/progress";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import Dialog from "@/components/ui/dialog";
import { getGoalsApi, updateGoalsApi, getDailySummaryApi } from "@/lib/api";
import { NutritionGoals } from "@/types/index";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";

const GOAL_FIELDS: Array<{
  key: keyof NutritionGoals;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  unit: string;
  color: string;
  desc: string;
  progressColor: "teal" | "cyan" | "purple" | "orange" | "blue";
}> = [
  {
    key: "calories",
    label: "Daily Calories",
    icon: Flame,
    unit: "kcal",
    color: "chart-orange",
    desc: "Your daily energy target.",
    progressColor: "orange",
  },
  {
    key: "protein",
    label: "Protein",
    icon: Zap,
    unit: "g",
    color: "chart-teal",
    desc: "Supports muscle and recovery.",
    progressColor: "teal",
  },
  {
    key: "carbs",
    label: "Carbohydrates",
    icon: Activity,
    unit: "g",
    color: "chart-cyan",
    desc: "Your primary energy source.",
    progressColor: "cyan",
  },
  {
    key: "fat",
    label: "Fat",
    icon: Target,
    unit: "g",
    color: "chart-purple",
    desc: "Essential for hormone health.",
    progressColor: "purple",
  },
];

const WELLNESS_TARGETS: Array<{
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  href: string;
  linkLabel: string;
  desc: string;
}> = [
  {
    label: "Weight",
    icon: Scale,
    href: "/health",
    linkLabel: "View weight trend",
    desc: "Track your weight over time.",
  },
  {
    label: "Water",
    icon: Droplets,
    href: "/fitness",
    linkLabel: "Log hydration",
    desc: "Monitor daily water intake.",
  },
  {
    label: "Activity",
    icon: Activity,
    href: "/activity",
    linkLabel: "Log activity",
    desc: "Record exercise and movement.",
  },
];

const EMPTY_GOALS: NutritionGoals = {
  id: "",
  userId: "",
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

export default function GoalsPage() {
  const { selectedDate } = useSelectedDate();
  const [editing, setEditing] = useState(false);
  const [goals, setGoals] = useState<NutritionGoals>(EMPTY_GOALS);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editGoals, setEditGoals] = useState<NutritionGoals>(EMPTY_GOALS);
  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [goalsData, summaryData] = await Promise.all([
        getGoalsApi(),
        getDailySummaryApi(selectedDate),
      ]);
      setGoals(goalsData);
      setSummary(summaryData);
    } catch (err: any) {
      setError(err.message || "Failed to load goals.");
      setGoals(EMPTY_GOALS);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hasGoals = useMemo(
    () =>
      (goals.calories ?? 0) > 0 ||
      (goals.protein ?? 0) > 0 ||
      (goals.carbs ?? 0) > 0 ||
      (goals.fat ?? 0) > 0,
    [goals],
  );

  const consumed = useMemo(() => {
    if (!summary?.consumed) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    return {
      calories: summary.consumed.calories ?? 0,
      protein: summary.consumed.protein_g ?? 0,
      carbs: summary.consumed.carbs_g ?? 0,
      fat: summary.consumed.fat_g ?? 0,
    };
  }, [summary]);

  const remaining = useMemo(() => {
    if (!summary?.remaining) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    return {
      calories: summary.remaining.calories ?? 0,
      protein: summary.remaining.protein_g ?? 0,
      carbs: summary.remaining.carbs_g ?? 0,
      fat: summary.remaining.fat_g ?? 0,
    };
  }, [summary]);

  const exceeded = useMemo(() => {
    if (!summary?.exceeded) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    return {
      calories: summary.exceeded.calories ?? 0,
      protein: summary.exceeded.protein_g ?? 0,
      carbs: summary.exceeded.carbs_g ?? 0,
      fat: summary.exceeded.fat_g ?? 0,
    };
  }, [summary]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await updateGoalsApi(goals);
      setGoals(data);
      setEditing(false);
      toast.success("Targets saved.");
    } catch (err: any) {
      setError(err.message || "Failed to save targets. Please try again.");
    }
  };

  const openEditDialog = () => {
    setEditGoals({ ...goals });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    setError("");
    try {
      const data = await updateGoalsApi(editGoals);
      setGoals(data);
      setEditDialogOpen(false);
      toast.success("Targets updated.");
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to update targets. Please try again.");
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all nutrition targets to zero?")) return;
    try {
      const data = await updateGoalsApi({
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      });
      setGoals(data);
      setEditDialogOpen(false);
      toast.success("Targets reset.");
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to reset targets. Please try again.");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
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

      {/* Hero */}
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
          <div className="pointer-events-none absolute -right-4 -top-4 h-32 w-32 rounded-full bg-chart-purple/10 blur-[60px]" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Nutrition Targets
              </p>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                Your Daily Goals
              </h1>
              <p className="mt-1 max-w-md text-sm text-text-muted">
                Set your daily nutrition targets for {selectedDate}. Progress
                rings update from today&apos;s logged meals.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!hasGoals && (
                <Button
                  onClick={openEditDialog}
                  className="rounded-lg bg-brand-blue px-3 py-2 text-xs font-medium text-text-inverse hover:bg-brand-blue-dark"
                >
                  <Plus size={14} className="mr-1" />
                  Set Targets
                </Button>
              )}
              {hasGoals && (
                <>
                  <Button
                    onClick={openEditDialog}
                    className="rounded-lg border border-border bg-input text-text-deep hover:bg-section transition-colors"
                  >
                    Edit Targets
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="text-text-muted hover:text-error"
                    aria-label="Reset all targets"
                  >
                    <Trash2 size={14} />
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {!hasGoals && (
        <Reveal delayMs={100}>
          <EmptyState
            icon={<Target size={32} />}
            title="No nutrition targets set yet"
            description="Set your daily calorie and macronutrient targets to see progress against your logged meals."
            action={
              <Button
                onClick={openEditDialog}
                className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-medium text-text-inverse hover:bg-brand-blue-dark"
              >
                <Plus size={14} className="mr-1" />
                Set Targets
              </Button>
            }
          />
        </Reveal>
      )}

      {hasGoals && (
        <>
          {/* Today&apos;s progress rings */}
          <Reveal delayMs={100}>
            <section className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <CardTitle>Today&apos;s Progress</CardTitle>
                  <CardDescription>
                    Consumed vs. target for {selectedDate}.
                  </CardDescription>
                </div>
                <Clock size={16} className="text-text-muted" />
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {GOAL_FIELDS.map((field) => {
                  const target = Number(goals[field.key] ?? 0);
                  const done = Number((consumed as Record<string, number>)[field.key]) || 0;
                  const left = Number((remaining as Record<string, number>)[field.key]) || 0;
                  const over = Number((exceeded as Record<string, number>)[field.key]) || 0;
                  const pct = target > 0 ? Math.round((done / target) * 100) : 0;
                  const status = target > 0 ? (over > 0 ? "over" : left > 0 ? "under" : "met") : "none";
                  return (
                    <div
                      key={field.label}
                      className="rounded-xl border border-border bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                            <field.icon size={14} />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-text-deep">
                              {field.label}
                            </p>
                            <p className="text-[10px] text-text-muted">
                              {field.desc}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-semibold tracking-tight px-2 py-0.5 rounded-full ${
                            status === "met"
                              ? "border-positive-soft bg-positive-soft text-positive"
                              : status === "over"
                                ? "border-error-soft bg-error-soft text-error"
                                : status === "under"
                                  ? "border-chart-teal-soft bg-chart-teal-soft text-chart-teal"
                                  : "border-border bg-section text-text-muted"
                          }`}
                        >
                          {status === "met" ? "Met" : status === "over" ? "Over" : status === "under" ? "Under" : "—"}
                        </span>
                      </div>
                      <CircularProgress
                        value={done}
                        max={target > 0 ? target : 1}
                        size={88}
                        strokeWidth={8}
                        label={
                          target > 0
                            ? `${done.toLocaleString()}${field.unit === "kcal" ? "" : " "}${field.unit === "kcal" ? " kcal" : ""}`
                            : "—"
                        }
                        sublabel={
                          target > 0
                            ? `${pct}% of ${target.toLocaleString()}${field.unit}`
                            : "No target set"
                        }
                        trackColor="var(--bg-section)"
                        strokeColor={`var(--chart-${field.progressColor})`}
                      />
                      {target > 0 && (
                        <div className="mt-3 space-y-1">
                          {over > 0 ? (
                            <p className="text-xs text-error">
                              Exceeded by {over.toLocaleString()}{field.unit}
                            </p>
                          ) : left > 0 ? (
                            <p className="text-xs text-text-muted">
                              {left.toLocaleString()}{field.unit} remaining
                            </p>
                          ) : (
                            <p className="text-xs text-positive">Target met</p>
                          )}
                          <ProgressBar
                            value={done}
                            max={target}
                            color={field.progressColor as any}
                            className="h-1.5"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </Reveal>

          {/* Wellness targets */}
          <Reveal delayMs={150}>
            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <Target size={18} className="text-chart-purple" />
                <h3 className="text-sm font-semibold text-text-deep">
                  Wellness Targets
                </h3>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {WELLNESS_TARGETS.map((t) => (
                  <Link
                    key={t.label}
                    href={t.href}
                    className="rounded-xl border border-border bg-input p-4 hover:bg-section transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                        <t.icon size={14} />
                      </div>
                      <span className="text-xs font-medium text-text-deep">
                        {t.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-muted">
                      {t.desc}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      <ArrowRight size={12} className="text-text-muted" />
                      <span className="text-[10px] font-medium text-text-muted">
                        {t.linkLabel}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </Reveal>

          {/* Edit dialog */}
          <Dialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            title="Edit Nutrition Targets"
          >
            <form onSubmit={handleEditSave} className="space-y-4">
              {GOAL_FIELDS.map((field) => (
                <div key={field.label} className="space-y-2">
                  <label className="text-sm font-medium text-text-deep">
                    {field.label} ({field.unit})
                  </label>
                  <Field
                    type="number"
                    min="0"
                    step="any"
                    value={String(editGoals[field.key] ?? 0)}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) {
                        setEditGoals({ ...editGoals, [field.key]: val });
                      }
                    }}
                    helperText={field.desc}
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Targets</Button>
              </div>
            </form>
          </Dialog>
        </>
      )}
    </PageContainer>
  );
}
