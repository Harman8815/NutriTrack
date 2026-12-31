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
    bg: "bg-positive text-[#062e1f]",
    icon: <CheckCircle2 size={16} className="shrink-0 text-[#065c45]" />,
  },
  error: {
    bg: "bg-error text-[#fff5f5]",
    icon: <AlertCircle size={16} className="shrink-0 text-white" />,
  },
  info: {
    bg: "bg-card text-text-deep border-border",
    icon: <Info size={16} className="shrink-0 text-brand-blue" />,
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
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${style.bg}`}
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
