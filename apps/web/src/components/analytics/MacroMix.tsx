import type { MacroMix } from "./types";

const SEGMENT_COLORS = {
  protein: "#9DB79C",
  carbs: "#DFC47C",
  fat: "#9DB0B8",
} as const;

const SEGMENT_TEXT_COLORS = {
  protein: "#0F241C",
  carbs: "#0F241C",
  fat: "#0F241C",
} as const;

interface MacroMixProps {
  mix: MacroMix;
  basis: string;
}

export function MacroMix({ mix, basis }: MacroMixProps) {
  const entries = [
    {
      key: "protein" as const,
      label: "Protein",
      grams: mix.protein.grams,
      calories: mix.protein.calories,
    },
    {
      key: "carbs" as const,
      label: "Carbs",
      grams: mix.carbs.grams,
      calories: mix.carbs.calories,
    },
    {
      key: "fat" as const,
      label: "Fat",
      grams: mix.fat.grams,
      calories: mix.fat.calories,
    },
  ];

  const hasEnergy = mix.totalCalories > 0;
  const segments = entries
    .filter((entry) => entry.calories > 0)
    .map((entry) => ({
      ...entry,
      share: entry.calories / mix.totalCalories,
    }));

  return (
    <div className="w-full max-w-[420px] ml-auto">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[11px] font-medium text-cream/70">Calorie mix</p>
        <p className="text-[11px] text-cream/55">{basis}</p>
      </div>

      <div
        className="mt-3 flex h-14 overflow-hidden rounded-[2px] bg-cream/10"
        role="img"
        aria-label={
          hasEnergy
            ? `Calorie mix: ${entries
                .map(
                  (entry) =>
                    `${entry.label} ${Math.round(
                      (entry.calories / mix.totalCalories) * 100,
                    )}%`,
                )
                .join(", ")}`
            : "No calorie data available"
        }
      >
        {hasEnergy ? (
          segments.map((segment) => (
            <div
              key={segment.key}
              className="h-full min-w-0"
              style={{
                width: `${segment.share * 100}%`,
                backgroundColor: SEGMENT_COLORS[segment.key],
                transition: "width 300ms ease-out",
              }}
            >
              {segment.share >= 0.18 ? (
                <div className="flex h-full flex-col items-center justify-center px-2 text-center">
                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: SEGMENT_TEXT_COLORS[segment.key] }}
                  >
                    {segment.label}
                  </span>
                  <span
                    className="mt-0.5 tabular-nums text-[10px] font-medium"
                    style={{ color: SEGMENT_TEXT_COLORS[segment.key] }}
                  >
                    {Math.round(segment.share * 100)}%
                  </span>
                </div>
              ) : null}
            </div>
          ))
        ) : (
          <div className="flex h-full w-full items-center justify-center px-4 text-center text-[11px] text-cream/65">
            No intake logged for this period.
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {entries.map((entry) => {
          const share =
            mix.totalCalories > 0
              ? (entry.calories / mix.totalCalories) * 100
              : 0;
          return (
            <div key={entry.key} className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0"
                  style={{ backgroundColor: SEGMENT_COLORS[entry.key] }}
                />
                <span className="truncate text-[10px] text-cream/65">
                  {entry.label}
                </span>
              </div>
              <p className="mt-1.5 tabular-nums text-[13px] font-medium text-cream">
                {entry.grams === null ? "—" : `${Math.round(entry.grams)}g`}
              </p>
              <p className="mt-0.5 tabular-nums text-[10px] text-cream/55">
                {Math.round(share)}% of calories
              </p>
            </div>
          );
        })}
      </div>

      {!mix.complete ? (
        <p className="mt-3 text-[11px] leading-relaxed text-cream/70">
          Some values are missing, so this split is partial.
        </p>
      ) : null}

      <p className="mt-3 text-[10px] leading-relaxed text-cream/55">
        Calculated from grams at 4/4/9 kcal per gram.
      </p>
    </div>
  );
}