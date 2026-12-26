import React from "react";

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string; dataKey?: string }>;
  label?: string | number;
  formatValue?: (v: number | string) => string;
  formatLabel?: (l: string | number) => string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  formatValue,
  formatLabel,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-text-deep">
        {formatLabel ? formatLabel(String(label)) : String(label)}
      </div>
      <div className="mt-1 space-y-0.5">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-text-muted">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name ?? "Value"}
            </span>
            <span className="font-semibold tabular-nums text-text-deep">
              {formatValue
                ? formatValue(entry.value as number)
                : String(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
