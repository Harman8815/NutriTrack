import React from "react";

interface ProgressBarProps {
  value: number;
  max: number;
  color?: "forest" | "sage" | "citrus" | "amber" | "terracotta";
  auto?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const COLOR_MAP: Record<NonNullable<ProgressBarProps["color"]>, string> = {
  forest: "bg-[#1B4332]",
  sage: "bg-[#52796F]",
  citrus: "bg-[#B5C942]",
  amber: "bg-[#C88A2B]",
  terracotta: "bg-[#B84A39]",
};

function autoColor(pct: number): NonNullable<ProgressBarProps["color"]> {
  if (pct >= 100) return "terracotta";
  if (pct >= 80) return "amber";
  return "forest";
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
  const resolvedColor = auto ? autoColor(pct) : (color ?? "forest");

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[#F4F1EA] ${
        size === "sm" ? "h-1.5" : "h-2.5"
      } ${className}`}
      role="progressbar"
      aria-valuenow={value}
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
}

export function CircularProgress({
  value,
  max,
  size = 132,
  strokeWidth = 10,
  label,
  sublabel,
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
          stroke="#F4F1EA"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1B4332"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label && (
          <span className="tabular-nums text-xl font-semibold text-[#1C1F1D]">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[11px] font-medium text-[#636B66]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
