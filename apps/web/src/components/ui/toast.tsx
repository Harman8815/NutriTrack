"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

interface ToastProps {
  open: boolean;
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  durationMs?: number;
}

const TOAST_STYLES: Record<
  ToastVariant,
  { bg: string; icon: React.ReactNode }
> = {
  success: {
    bg: "border-[#194C3B]/20 bg-[#194C3B] text-white",
    icon: <CheckCircle2 size={16} className="shrink-0 text-[#B6BC68]" />,
  },
  error: {
    bg: "border-[#C46A4A]/30 bg-[#C46A4A] text-white",
    icon: <AlertCircle size={16} className="shrink-0 text-white" />,
  },
  info: {
    bg: "border-[#E2DFD4] bg-white text-[#252B27]",
    icon: <Info size={16} className="shrink-0 text-[#194C3B]" />,
  },
};

export function Toast({
  open,
  message,
  variant = "success",
  onClose,
  durationMs = 3000,
}: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, durationMs);
    return () => clearTimeout(timer);
  }, [open, durationMs, onClose]);

  if (!open) return null;

  const style = TOAST_STYLES[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all ${style.bg}`}
    >
      {style.icon}
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="ml-1 rounded-md p-0.5 opacity-80 transition-opacity hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}
