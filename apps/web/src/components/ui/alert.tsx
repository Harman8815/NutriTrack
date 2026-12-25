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
    container: "border-[#A9B99E]/50 bg-[#E9EEE5]/60 text-[#194C3B]",
    icon: <Info size={16} className="shrink-0 text-[#194C3B]" />,
  },
  success: {
    container: "border-[#194C3B]/25 bg-[#E9EEE5] text-[#123B2E]",
    icon: <CheckCircle2 size={16} className="shrink-0 text-[#194C3B]" />,
  },
  warning: {
    container: "border-[#B6BC68]/50 bg-[#F2F3DF] text-[#252B27]",
    icon: <AlertTriangle size={16} className="shrink-0 text-[#9A9F45]" />,
  },
  destructive: {
    container: "border-[#C46A4A]/35 bg-[#F9EDE8] text-[#8F3F24]",
    icon: <AlertCircle size={16} className="shrink-0 text-[#C46A4A]" />,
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
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <div className="mt-0.5">{style.icon}</div>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5 text-xs opacity-90" : "text-xs"}>
          {children}
        </div>
      </div>
    </div>
  );
}
