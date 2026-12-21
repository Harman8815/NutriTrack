import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4CFC3] bg-[#FAF8F5] px-6 py-10 text-center">
      {icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0EB] text-[#1B4332]">
          {icon}
        </div>
      )}
      <h4 className="text-sm font-semibold text-[#1C1F1D]">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-[#636B66]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
