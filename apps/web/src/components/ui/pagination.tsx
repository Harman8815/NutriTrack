"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  count: number;
  pageSize: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onChange: (page: number) => void;
}

export function Pagination({
  page,
  totalPages,
  count,
  pageSize,
  hasPrevious,
  hasNext,
  onChange,
}: PaginationProps) {
  const from = Math.min((page - 1) * pageSize + 1, count);
  const to = Math.min(page * pageSize, count);

  const goTo = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    onChange(nextPage);
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border-soft">
      <div className="text-xs text-text-muted">
        Showing {from}-{to} of {count}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevious || page === 1}
          onClick={() => goTo(page - 1)}
          aria-label="Previous page"
          className={cn(
            "rounded-xl px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
            !hasPrevious || page === 1
              ? "border border-border bg-section text-text-muted"
              : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark",
          )}
        >
          <ChevronLeft size={14} className="mr-1 inline" />
          Prev
        </button>
        <span className="text-xs font-medium text-text-deep">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={!hasNext}
          onClick={() => goTo(page + 1)}
          aria-label="Next page"
          className={cn(
            "rounded-xl px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
            !hasNext
              ? "border border-border bg-section text-text-muted"
              : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark",
          )}
        >
          Next <ChevronRight size={14} className="ml-1 inline" />
        </button>
      </div>
    </div>
  );
}
