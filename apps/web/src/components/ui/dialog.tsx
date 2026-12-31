"use client";

import * as React from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
}

export default function Dialog({
  open,
  onOpenChange,
  title,
  children,
}: DialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="fixed inset-0 z-[99] bg-black/40 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-[100] w-full max-w-md mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
        {title && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2
              id="dialog-title"
              className="text-lg font-semibold tracking-tight text-text-deep"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-sm text-text-muted transition-colors hover:bg-section hover:text-text-deep"
            >
              ×
            </button>
          </div>
        )}
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
}
