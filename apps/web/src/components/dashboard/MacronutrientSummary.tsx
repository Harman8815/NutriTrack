
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface MacronutrientSummaryProps {
  macros: {
    protein: { consumed: number; target: number; unit: string };
    carbs: { consumed: number; target: number; unit: string };
    fat: { consumed: number; target: number; unit: string };
  };
}

const MACRO_CONFIG: { key: keyof MacronutrientSummaryProps["macros"]; label: string; color: string }[] = [
  { key: "protein", label: "Protein", color: "bg-blue-500" },
  { key: "carbs", label: "Carbohydrates", color: "bg-emerald-500" },
  { key: "fat", label: "Fat", color: "bg-amber-500" },
];

export function MacronutrientSummary({ macros }: MacronutrientSummaryProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-semibold">Macronutrient Summary</h2>
          <p className="mt-1 text-sm text-gray-400">
            Track protein, carbs, and fat against your daily targets.
          </p>
        </div>
        <Flame size={18} className="text-gray-400" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {MACRO_CONFIG.map(({ key, label, color }) => {
          const macro = macros[key];
          const percentage =
            macro.target > 0
              ? Math.min(Math.round((macro.consumed / macro.target) * 100), 100)
              : 0;
          const remaining = macro.target - macro.consumed;

          return (
            <div
              key={label}
              className="rounded-lg border border-gray-100 bg-gray-50 p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">
                  {label}
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {macro.consumed}/{macro.target}{macro.unit}
                </span>
              </div>

              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden mb-2">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    color,
                  )}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">{percentage}% of target</span>
                <span
                  className={cn(
                    "font-medium",
                    remaining >= 0
                      ? "text-emerald-600"
                      : "text-rose-600",
                  )}
                >
                  {remaining >= 0
                    ? `${remaining}${macro.unit} remaining`
                    : `${Math.abs(remaining)}${macro.unit} over`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
        <span>Progress toward daily macro targets</span>
      </div>
    </section>
  );
}
