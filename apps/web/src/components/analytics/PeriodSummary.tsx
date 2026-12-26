import { formatInt } from "./analytics-utils";
import type { SummaryRow, SummaryTone } from "./types";

const TONE_STYLES: Record<
  SummaryTone,
  { dot: string; fill: string }
> = {
  forest: { dot: "bg-forest", fill: "bg-forest" },
  ochre: { dot: "bg-ochre", fill: "bg-ochre" },
  slate: { dot: "bg-slate", fill: "bg-slate" },
  clay: { dot: "bg-clay", fill: "bg-clay" },
};

interface PeriodSummaryProps {
  rows: SummaryRow[];
  title: string;
  basis: string;
  footnote?: string;
}

export function PeriodSummary({
  rows,
  title,
  basis,
  footnote,
}: PeriodSummaryProps) {
  return (
    <section aria-labelledby="period-summary-title">
      <div className="flex items-end justify-between gap-4">
        <h2
          id="period-summary-title"
          className="font-editorial text-2xl leading-tight tracking-[-0.02em] text-ink"
        >
          {title}
        </h2>
        <p className="max-w-[180px] text-right text-[10px] leading-relaxed text-muted">
          {basis}
        </p>
      </div>

      <div className="mt-3 border-t border-ink/15">
        {rows.map((row) => {
          const tones = TONE_STYLES[row.tone];
          const percent =
            row.goal > 0 && row.value !== null
              ? Math.min(100, (row.value / row.goal) * 100)
              : 0;
          const detailColor =
            row.state === "over"
              ? "text-clay-ink"
              : row.state === "no-goal" || row.state === "no-data"
                ? "text-muted"
                : "text-ink-soft";

          return (
            <div key={row.key} className="py-3.5">
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 ${tones.dot}`}
                  />
                  <p className="truncate text-[13px] font-medium text-ink">
                    {row.label}
                  </p>
                </div>
                <p className="shrink-0 tabular-nums text-[19px] font-semibold leading-none text-ink">
                  {row.value === null ? "—" : formatInt(row.value)}
                  <span className="ml-1 text-[11px] font-normal text-muted">
                    {row.unit}
                  </span>
                </p>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <div className="h-1 flex-1 bg-paper-deep">
                  <div
                    className={`h-full ${tones.fill} transition-[width] duration-300 ease-out`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p
                  className={`w-[78px] shrink-0 text-right text-[11px] font-medium ${detailColor}`}
                >
                  {row.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {footnote ? (
        <p className="mt-1 text-[10px] leading-relaxed text-muted">
          {footnote}
        </p>
      ) : null}
    </section>
  );
}