import React from "react";

export type ProgressColor =
  | "teal"
  | "cyan"
  | "purple"
  | "orange"
  | "blue"
  | "rose"
  | "forest"
  | "sage"
  | "citrus"
  | "amber"
  | "terracotta";

interface ProgressBarProps {
  value: number;
  max: number;
  color?: ProgressColor;
  auto?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const COLOR_MAP: Record<ProgressColor, string> = {
  teal: "bg-chart-teal",
  cyan: "bg-chart-cyan",
  purple: "bg-chart-purple",
  orange: "bg-chart-orange",
  blue: "bg-brand-blue",
  rose: "bg-chart-rose",
  // Backwards-compatible aliases for the original palette.
  forest: "bg-brand-blue",
  sage: "bg-chart-teal",
  citrus: "bg-chart-cyan",
  amber: "bg-chart-orange",
  terracotta: "bg-chart-rose",
};

function autoColor(pct: number): ProgressColor {
  if (pct >= 100) return "teal";
  if (pct >= 80) return "cyan";
  return "blue";
}

export function ProgressBar({
  value,
  max,
  color,
  auto = false,
  size = "md",
  className = "",
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));
  const resolvedColor = auto ? autoColor(pct) : (color ?? "blue");

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-section ${
        size === "sm" ? "h-1.5" : "h-2"
      } ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${COLOR_MAP[resolvedColor]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

interface CircularProgressProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  trackColor?: string;
  strokeColor?: string;
  labelClassName?: string;
  sublabelClassName?: string;
}

export function CircularProgress({
  value,
  max,
  size = 132,
  strokeWidth = 10,
  label,
  sublabel,
  trackColor,
  strokeColor,
  labelClassName,
  sublabelClassName,
}: CircularProgressProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor ?? "var(--bg-section)"}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor ?? "var(--brand-blue)"}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label && (
          <span
            className={`tabular-nums text-xl font-semibold tracking-tight text-text-deep ${labelClassName ?? ""}`}
          >
            {label}
          </span>
        )}
        {sublabel && (
          <span
            className={`text-[11px] font-medium text-text-muted ${sublabelClassName ?? ""}`}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
