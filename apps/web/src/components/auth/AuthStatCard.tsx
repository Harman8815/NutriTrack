import React from "react";

interface AuthStatCardProps {
  icon?: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  tone?: "blue" | "cyan" | "emerald" | "amber";
  className?: string;
}

const TONES: Record<NonNullable<AuthStatCardProps["tone"]>, string> = {
  blue: "bg-white/10 border-white/15 text-white",
  cyan: "bg-cyan-400/10 border-cyan-300/20 text-cyan-100",
  emerald: "bg-emerald-400/10 border-emerald-300/20 text-emerald-100",
  amber: "bg-amber-400/10 border-amber-300/20 text-amber-100",
};

export default function AuthStatCard({
  icon,
  label,
  value,
  unit,
  tone = "blue",
  className = "",
}: AuthStatCardProps) {
  return (
    <div
      className={`rounded-2xl border backdrop-blur-md px-4 py-3 shadow-xl shadow-black/10 ${TONES[tone]} ${className}`}
    >
      <div className="flex items-center gap-2.5">
        {icon && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider opacity-75">
            {label}
          </p>
          <p className="mt-0.5 text-lg font-bold tabular-nums leading-none">
            {value}
            {unit && (
              <span className="ml-1 text-xs font-medium opacity-70">{unit}</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}