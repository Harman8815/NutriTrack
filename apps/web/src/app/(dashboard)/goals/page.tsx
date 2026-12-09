
"use client";

import { useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { NutritionGoals } from "@/types/index";
import { Button } from "@/components/ui/button";
import { Target, Flame, Zap, Activity } from "lucide-react";

const MOCK_GOALS: NutritionGoals = {
  id: "g1",
  userId: "u1",
  calories: 2800,
  protein: 160,
  carbs: 320,
  fat: 80,
};

interface GoalField {
  key: keyof NutritionGoals;
  label: string;
  icon: React.ElementType;
  unit: string;
  color: string;
}

const GOAL_FIELDS: GoalField[] = [
  {
    key: "calories",
    label: "Daily Calories",
    icon: Flame,
    unit: "kcal",
    color: "bg-rose-500",
  },
  {
    key: "protein",
    label: "Protein",
    icon: Zap,
    unit: "g",
    color: "bg-blue-500",
  },
  {
    key: "carbs",
    label: "Carbohydrates",
    icon: Activity,
    unit: "g",
    color: "bg-emerald-500",
  },
  {
    key: "fat",
    label: "Fat",
    icon: Target,
    unit: "g",
    color: "bg-amber-500",
  },
];

export default function Goals() {
  const [editing, setEditing] = useState(false);
  const [goals, setGoals] = useState<NutritionGoals>(MOCK_GOALS);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(false);
  };

  return (
    <PageContainer
      title="Nutrition Goals"
      description="View and update your daily calorie and macronutrient targets."
    >
      <div className="space-y-8">
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold">Daily Targets</h2>
              <p className="mt-1 text-sm text-gray-400">
                Set your daily nutrition targets. These are reflected across
                the dashboard and nutrition summaries.
              </p>
            </div>
            <Button
              onClick={() => setEditing(!editing)}
              variant={editing ? "destructive" : "default"}
              size="sm"
            >
              {editing ? "Cancel" : "Edit Targets"}
            </Button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {GOAL_FIELDS.map((field) => (
              <div
                key={field.label}
                className="flex items-center gap-4 p-4 rounded-lg border border-gray-100 bg-white"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg {field.color}20 text-[field.color.slice(4,-3)]-600">
                  <field.icon size={18} />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900 block">
                    {field.label}
                  </label>
                  {editing ? (
                    <input
                      type="number"
                      value={String(goals[field.key])}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val)) {
                          setGoals({ ...goals, [field.key]: val });
                        }
                      }}
                      min="0"
                      className="w-32 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-gray-50"
                    />
                  ) : (
                    <p className="text-lg font-semibold text-gray-900">
                      {goals[field.key]} {field.unit}
                    </p>
                  )}
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              {editing ? (
                <Button type="submit">Save Targets</Button>
              ) : null}
            </div>
          </form>
        </section>

        {!editing && (
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              How targets are used
            </h3>
            <div className="space-y-3 text-sm text-gray-600">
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
        )}
      </div>
    </PageContainer>
  );
}
