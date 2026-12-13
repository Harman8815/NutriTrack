
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CalorieSummaryProps {
  consumed: number;
  target: number;
}

export function CalorieSummary({ consumed, target }: CalorieSummaryProps) {
  const remaining = target - consumed;
  const exceeded = consumed > target;
  const percentage = Math.min(Math.round((consumed / target) * 100), 100);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-semibold">Daily Calorie Summary</h2>
          <p className="mt-1 text-sm text-gray-400">
            Track your daily calorie intake against your target.
          </p>
        </div>
        <Link
          href="/nutrition"
          className="text-sm font-medium text-emerald-600 hover:underline flex items-center gap-1"
        >
          Manage meals <ChevronRight size={14} />
        </Link>
      </div>

      <div className="flex items-end justify-between gap-4 mb-4">
        <div className="text-right">
          <span className="text-4xl font-bold text-gray-900">{consumed}</span>
          <span className="text-sm text-gray-400">kcal consumed</span>
        </div>
        <div className="text-right">
          <span className="text-4xl font-bold text-gray-900">{target}</span>
          <span className="text-sm text-gray-400">kcal target</span>
        </div>
      </div>

      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            exceeded ? "bg-rose-500" : "bg-emerald-500",
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Remaining</span>
        <span
          className={cn(
            "font-semibold",
            remaining >= 0
              ? "text-emerald-600"
              : "text-rose-600",
          )}
        >
          {exceeded
            ? `Exceeded by ${Math.abs(remaining)} kcal`
            : `${remaining} kcal remaining`}
        </span>
      </div>

      <p className="mt-2 text-xs text-gray-400">
        {exceeded
          ? "You have exceeded your daily calorie target."
          : remaining > 0
            ? `You have ${remaining} kcal left for today.`
            : "You've met your daily calorie target."}
      </p>
    </section>
  );
}
