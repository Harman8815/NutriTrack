import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "teal" | "cyan" | "purple" | "orange" | "positive" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    default: "bg-brand-blue-soft text-brand-blue-dark",
    secondary: "bg-section text-text-body",
    destructive: "bg-error-soft text-error",
    outline: "border border-border bg-input",
    teal: "bg-chart-teal-soft text-chart-teal",
    cyan: "bg-chart-cyan-soft text-chart-cyan",
    purple: "bg-chart-purple-soft text-chart-purple",
    orange: "bg-chart-orange-soft text-chart-orange",
    positive: "bg-positive-soft text-positive",
    warning: "bg-warning-soft text-warning",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight",
        variants[variant ?? "default"],
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
