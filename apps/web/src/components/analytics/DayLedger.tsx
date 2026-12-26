import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { CalendarX2 } from "lucide-react";
import {
  formatInt,
  formatLedgerDate,
  todayISO,
  type Goals,
} from "./analytics-utils";
import type { DayPoint } from "./types";

interface DayLedgerProps {
  days: DayPoint[];
  selectedISO: string;
  goals: Goals;
  maxCalories: number;
  label: string;
  onSelect: (iso: string) => void;
  onRetry?: () => void;
  hasPartial: boolean;
}

interface Delta {
  text: string;
  className: string;
}

function getDelta(day: DayPoint, goals: Goals): Delta {
  if (day.calories === null) {
    return { text: "No data", className: "text-muted" };
  }
  if (goals.calories <= 0) {
    return { text: "No goal", className: "text-muted" };
  }

  const remaining =
    day.remainingCalories ?? goals.calories - day.calories;
  const exceeded =
    day.exceededCalories ?? (remaining < 0 ? -remaining : 0);

  if (exceeded > 0) {
    return {
      text: `${formatInt(exceeded)} over`,
      className: "text-clay-ink",
    };
  }
  if (remaining > 0) {
    return {
      text: `${formatInt(remaining)} left`,
      className: "text-ink-soft",
    };
  }
  return { text: "Goal met", className: "text-forest" };
}

export function DayLedger({
  days,
  selectedISO,
  goals,
  maxCalories,
  label,
  onSelect,
  onRetry,
  hasPartial,
}: DayLedgerProps) {
  if (days.length === 0) {
    return (
      <section aria-labelledby="day-ledger-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="day-ledger-title"
              className="font-editorial text-3xl leading-tight tracking-[-0.02em] text-ink"
            >
              Day by day
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              Select a day to inspect it.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <EmptyState
            icon={<CalendarX2 size={20} strokeWidth={1.75} />}
            title="No days to show"
            description="This period has no nutrition data yet. Log a meal to start the record."
            action={
              <Link
                href={`/nutrition?date=${todayISO()}`}
                className="inline-flex items-center rounded-[2px] bg-forest px-4 py-2 text-[13px] font-semibold text-cream transition-colors hover:bg-forest-soft"
              >
                Log a meal
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="day-ledger-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="day-ledger-title"
            className="font-editorial text-3xl leading-tight tracking-[-0.02em] text-ink"
          >
            Day by day
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Select a day to inspect it.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[11px] text-muted">{label}</p>
          {hasPartial && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-[2px] border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-paper-deep"
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 border-t border-ink/20">
        <div className="hidden grid-cols-[1.5fr_1fr_1.6fr_1fr] items-center gap-3 border-b border-line px-3 py-2 text-[10px] font-medium text-muted md:grid">
          <span>Day</span>
          <span>Calories</span>
          <span>Macros</span>
          <span>vs goal</span>
        </div>

        {days.map((day) => {
          const delta = getDelta(day, goals);
          const barPercent =
            maxCalories > 0 && day.calories !== null
              ? Math.min(100, (day.calories / maxCalories) * 100)
              : 0;
          const isSelected = day.iso === selectedISO;
          const isToday = day.iso === todayISO();

          return (
            <button
              key={day.iso}
              type="button"
              onClick={() => onSelect(day.iso)}
              aria-label={
                day.longLabel +
                ": " +
                (day.calories === null
                  ? "no calorie data"
                  : formatInt(day.calories) + " calories") +
                ", protein " +
                (day.protein === null ? "unknown" : formatInt(day.protein) + "g") +
                ", carbs " +
                (day.carbs === null ? "unknown" : formatInt(day.carbs) + "g") +
                ", fat " +
                (day.fat === null ? "unknown" : formatInt(day.fat) + "g") +
                ", " +
                delta.text +
                "."
              }
              className={`grid w-full grid-cols-2 items-start gap-x-3 gap-y-2 border-b border-line px-3 py-3 text-left transition-colors last:border-b-0 hover:bg-paper-deep md:grid-cols-[1.5fr_1fr_1.6fr_1fr] md:items-center md:gap-3 ${
                isSelected
                  ? "bg-paper-deep shadow-[inset_2px_0_0_#1d4434]"
                  : ""
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-[13px] font-semibold text-ink">
                    {formatLedgerDate(day.iso)}
                  </p>
                  {isToday ? (
                    <span className="rounded-[2px] bg-forest/10 px-1.5 py-0.5 text-[9px] font-semibold text-forest">
                      Today
                    </span>
                  ) : null}
                  {day.incomplete ? (
                    <span className="rounded-[2px] bg-clay/10 px-1.5 py-0.5 text-[9px] font-semibold text-clay-ink">
                      Partial
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  {day.mealCount} {day.mealCount === 1 ? "meal" : "meals"} ·{" "}
                  {day.itemCount} {day.itemCount === 1 ? "item" : "items"}
                  {day.mealCount === 0 ? " · no meals logged" : ""}
                </p>
              </div>

              <div className="min-w-0">
                <p className="tabular-nums text-[14px] font-semibold text-ink">
                  {day.calories === null ? "—" : formatInt(day.calories)}
                </p>
                <div className="mt-1.5 h-1 w-full max-w-[120px] bg-paper-deep">
                  <div
                    className={`h-full ${
                      day.calories !== null &&
                      day.calories > goals.calories &&
                      goals.calories > 0
                        ? "bg-clay"
                        : "bg-forest"
                    }`}
                    style={{ width: `${barPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                <span className="text-forest">
                  P {day.protein === null ? "—" : formatInt(day.protein)}
                </span>
                <span className="text-ochre-ink">
                  C {day.carbs === null ? "—" : formatInt(day.carbs)}
                </span>
                <span className="text-slate-ink">
                  F {day.fat === null ? "—" : formatInt(day.fat)}
                </span>
              </div>

              <div className="text-right">
                <p className={`text-[11px] font-medium ${delta.className}`}>
                  {delta.text}
                </p>
                <p className="mt-1 text-[10px] text-muted">
                  {goals.calories > 0 ? "vs goal" : "No goal"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}