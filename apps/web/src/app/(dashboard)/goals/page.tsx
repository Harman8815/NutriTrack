"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Target,
  Flame,
  Zap,
  Activity,
  ArrowRight,
  Clock,
  Calories,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Toast } from "@/components/ui/toast";
import { CircularProgress } from "@/components/ui/progress";
import { CardTitle, CardDescription } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { getGoalsApi, updateGoalsApi } from "@/lib/api";
import { NutritionGoals } from "@/types/index";

const GOAL_FIELDS: Array<{
  key: keyof NutritionGoals;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  unit: string;
  color: string;
  desc: string;
}> = [
  {
    key: "calories",
    label: "Daily Calories",
    icon: Flame,
    unit: "kcal",
    color: "chart-orange",
    desc: "Your daily energy target.",
  },
  {
    key: "protein",
    label: "Protein",
    icon: Zap,
    unit: "g",
    color: "chart-teal",
    desc: "Supports muscle and recovery.",
  },
  {
    key: "carbs",
    label: "Carbohydrates",
    icon: Activity,
    unit: "g",
    color: "chart-cyan",
    desc: "Your primary energy source.",
  },
  {
    key: "fat",
    label: "Fat",
    icon: Target,
    unit: "g",
    color: "chart-purple",
    desc: "Essential for hormone health.",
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
  const [editing, setEditing] = useState(false);
  const [goals, setGoals] = useState<NutritionGoals>(EMPTY_GOALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastOpen, setToastOpen] = useState(false);

  const loadGoals = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getGoalsApi();
      setGoals(data);
    } catch (err: any) {
      setError(err.message || "Failed to load targets.");
      setGoals(EMPTY_GOALS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await updateGoalsApi(goals);
      setGoals(data);
      setEditing(false);
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to save targets. Please try again.");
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

      <Reveal>
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
          <div
            className="pointer-events-none absolute -right-4 -top-4 h-32 w-32 rounded-full bg-chart-purple/10 blur-[60px]"
          />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Nutrition Targets
              </p>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                Your Daily Goals
              </h1>
              <p className="mt-1 max-w-md text-sm text-text-muted">
                Set your daily nutrition targets. These are reflected across
                the dashboard and nutrition summaries.
              </p>
            </div>

            <Button
              onClick={() => setEditing(!editing)}
              className="rounded-lg border border-border bg-input text-text-deep hover:bg-section transition-colors"
            >
              {editing ? "Cancel" : "Edit Targets"}
            </Button>
          </div>
        </section>
      </Reveal>

      <Reveal delayMs={100}>
        <form onSubmit={handleSave} className="space-y-6">
          {GOAL_FIELDS.map((field) => (
            <div key={field.label} className="space-y-2">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${field.color}-soft ${field.color}`}
                >
                  <field.icon size={16} />
                </div>
                <label className="text-sm font-medium text-text-deep">
                  {field.label}
                </label>
              </div>
              {editing ? (
                <Field
                  label={field.unit}
                  type="number"
                  min="0"
                  step="any"
                  value={String(goals[field.key] ?? 0)}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) {
                      setGoals({ ...goals, [field.key]: val });
                    }
                  }}
                  helperText={field.desc}
                />
              ) : (
                <div className="bg-section rounded-lg px-4 py-3">
                  <p className="tabular-nums text-2xl font-bold tracking-tight text-text-deep">
                    {goals[field.key] > 0 ? goals[field.key] : "—"}
                    {goals[field.key] > 0 && (
                      <span className="ml-1 text-xs font-medium text-text-muted">
                        {field.unit}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[11px] text-text-muted">
                    {field.desc}
                  </p>
                </div>
              )}
            </div>
          ))}

          {editing && (
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Targets</Button>
            </div>
          )}
        </form>
      </Reveal>

      {!editing && (
        <Reveal delayMs={150}>
          <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-text-muted" />
              <h3 className="text-sm font-semibold text-text-deep">
                How Targets Are Used
              </h3>
            </div>
            <div className="space-y-3 text-sm text-text-body leading-relaxed">
              <p>
                • Your calorie target appears on the dashboard alongside your
                daily consumption.
              </p>
              <p>
                • Macronutrient targets are shown as progress bars against your
                logged intake.
              </p>
              <p>
                • Remaining or exceeded amounts are calculated automatically for
                each target.
              </p>
            </div>
          </section>
        </Reveal>
      )}

      <Toast open={toastOpen} message="Targets saved." onClose={() => setToastOpen(false)} />
    </PageContainer>
  );
}
