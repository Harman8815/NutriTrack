"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  X,
} from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info" | "loading";

export interface ToastOptions {
  title?: string;
  description?: string;
  duration?: number;
  persistent?: boolean;
  action?: { label: string; onClick: () => void };
  id?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  variant: ToastVariant;
  createdAt: number;
}

export interface ToastContextValue {
  show: (
    variant: ToastVariant,
    message: string,
    options?: ToastOptions,
  ) => string;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
  warning: (message: string, options?: ToastOptions) => string;
  info: (message: string, options?: ToastOptions) => string;
  loading: (message: string, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  promise: <T>(
    p: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((err: unknown) => string);
    },
    options?: ToastOptions,
  ) => Promise<T>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATIONS: Record<ToastVariant, number> = {
  success: 3500,
  info: 4000,
  warning: 5500,
  error: 6000,
  loading: 0,
};

const VARIANT_CONFIG: Record<
  ToastVariant,
  {
    icon: React.ReactNode;
    accent: string;
    bg: string;
    border: string;
    glow: string;
  }
> = {
  success: {
    icon: <CheckCircle2 size={18} />,
    accent: "text-emerald-600",
    bg: "bg-emerald-50/95",
    border: "border-emerald-200",
    glow: "shadow-emerald-500/10",
  },
  error: {
    icon: <AlertCircle size={18} />,
    accent: "text-rose-600",
    bg: "bg-rose-50/95",
    border: "border-rose-200",
    glow: "shadow-rose-500/10",
  },
  warning: {
    icon: <AlertTriangle size={18} />,
    accent: "text-amber-600",
    bg: "bg-amber-50/95",
    border: "border-amber-200",
    glow: "shadow-amber-500/10",
  },
  info: {
    icon: <Info size={18} />,
    accent: "text-sky-600",
    bg: "bg-sky-50/95",
    border: "border-sky-200",
    glow: "shadow-sky-500/10",
  },
  loading: {
    icon: <Loader2 size={18} className="animate-spin" />,
    accent: "text-brand-blue",
    bg: "bg-card/95",
    border: "border-border",
    glow: "shadow-brand-blue/10",
  },
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const cfg = VARIANT_CONFIG[item.variant];
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);
  const pausedRef = useRef(false);
  const startRef = useRef<number>(0);
  const remainingRef = useRef<number>(0);

  const duration =
    item.persistent || item.variant === "loading"
      ? 0
      : (item.duration ?? DEFAULT_DURATIONS[item.variant]);

  const dismiss = useCallback(() => {
    setVisible(false);
    setTimeout(() => onDismiss(item.id), 280);
  }, [item.id, onDismiss]);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    if (!duration) return;
    startRef.current = Date.now();
    remainingRef.current = duration;
    let raf = 0;
    const tick = () => {
      if (pausedRef.current) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const elapsed = Date.now() - startRef.current;
      const pct = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(pct);
      if (pct <= 0) {
        dismiss();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, dismiss]);

  const handleMouseEnter = () => {
    pausedRef.current = true;
  };
  const handleMouseLeave = () => {
    pausedRef.current = false;
    startRef.current = Date.now();
    remainingRef.current = progress * duration;
  };

  return (
    <div
      role={item.variant === "error" ? "alert" : "status"}
      aria-live={item.variant === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl border ${cfg.border} ${cfg.bg} shadow-lg ${cfg.glow} backdrop-blur-md transition-all duration-300 ease-out ${
        visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <span className={`mt-0.5 shrink-0 ${cfg.accent}`}>{cfg.icon}</span>
        <div className="min-w-0 flex-1">
          {item.title && (
            <p className="text-sm font-semibold text-text-deep">{item.title}</p>
          )}
          {item.description && (
            <p
              className={`text-sm text-text-body ${item.title ? "mt-0.5" : ""}`}
            >
              {item.description}
            </p>
          )}
          {item.action && (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick();
                dismiss();
              }}
              className={`mt-2 text-xs font-semibold ${cfg.accent} hover:underline`}
            >
              {item.action.label}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md p-1 text-text-muted transition-colors hover:bg-section hover:text-text-deep"
        >
          <X size={14} />
        </button>
      </div>
      {duration > 0 && (
        <div className="h-0.5 w-full bg-section/60">
          <div
            className={`h-full ${cfg.accent.replace("text-", "bg-")} transition-none`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => setToasts([]), []);

  const show = useCallback(
    (variant: ToastVariant, message: string, options?: ToastOptions) => {
      const id =
        options?.id ??
        `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      // prevent duplicates
      setToasts((prev) => {
        if (prev.some((t) => t.id === id)) return prev;
        return [
          ...prev,
          {
            id,
            variant,
            title: options?.title,
            description: message,
            duration: options?.duration,
            persistent: options?.persistent,
            action: options?.action,
            createdAt: Date.now(),
          },
        ].slice(-5);
      });
      return id;
    },
    [],
  );

  const success = useCallback(
    (m: string, o?: ToastOptions) => show("success", m, o),
    [show],
  );
  const error = useCallback(
    (m: string, o?: ToastOptions) => show("error", m, o),
    [show],
  );
  const warning = useCallback(
    (m: string, o?: ToastOptions) => show("warning", m, o),
    [show],
  );
  const info = useCallback(
    (m: string, o?: ToastOptions) => show("info", m, o),
    [show],
  );
  const loading = useCallback(
    (m: string, o?: ToastOptions) => show("loading", m, o),
    [show],
  );

  const promise = useCallback(
    async <T,>(
      p: Promise<T>,
      messages: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((err: unknown) => string);
      },
      options?: ToastOptions,
    ): Promise<T> => {
      const id = show("loading", messages.loading, {
        ...options,
        id: options?.id,
      });
      try {
        const data = await p;
        dismiss(id);
        show(
          "success",
          typeof messages.success === "function"
            ? messages.success(data)
            : messages.success,
          options,
        );
        return data;
      } catch (err) {
        dismiss(id);
        show(
          "error",
          typeof messages.error === "function"
            ? messages.error(err)
            : messages.error,
          options,
        );
        throw err;
      }
    },
    [show, dismiss],
  );

  const value: ToastContextValue = useMemo(
    () => ({
      show,
      success,
      error,
      warning,
      info,
      loading,
      dismiss,
      dismissAll,
      promise,
    }),
    [show, success, error, warning, info, loading, dismiss, dismissAll, promise],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted &&
        createPortal(
          <div
            className="pointer-events-none fixed inset-0 z-[9999] flex flex-col items-end gap-3 p-4 sm:p-6"
            aria-label="Notifications"
          >
            <div className="flex w-full max-w-sm flex-col gap-3">
              {toasts.map((t) => (
                <ToastCard key={t.id} item={t} onDismiss={dismiss} />
              ))}
            </div>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
