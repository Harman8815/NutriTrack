import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

type AlertVariant = "info" | "success" | "warning" | "destructive";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: React.ReactNode }
> = {
  info: {
    container: "border-chart-teal-soft bg-chart-teal-soft",
    icon: <Info size={16} className="shrink-0 text-chart-teal" />,
  },
  success: {
    container: "border-positive-soft bg-positive-soft",
    icon: <CheckCircle2 size={16} className="shrink-0 text-positive" />,
  },
  warning: {
    container: "border-warning-soft bg-warning-soft",
    icon: <AlertTriangle size={16} className="shrink-0 text-warning" />,
  },
  destructive: {
    container: "border-error-soft bg-error-soft",
    icon: <AlertCircle size={16} className="shrink-0 text-error" />,
  },
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-text-deep ${style.container} ${className}`}
    >
      <div className="mt-0.5">{style.icon}</div>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5 text-xs text-text-body" : "text-xs"}>
          {children}
        </div>
      </div>
    </div>
  );
}
