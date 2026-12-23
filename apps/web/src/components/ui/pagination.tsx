"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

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
    <div
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#E5E1D8]"
    >
      <div className="text-xs text-[#636B66]">
        Showing {from}-{to} of {count}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevious || page === 1}
          onClick={() => goTo(page - 1)}
          aria-label="Previous page"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
            !hasPrevious || page === 1
              ? "border border-[#E5E1D8] text-[#999D94] bg-[#FAF8F5]"
              : "border-[#1B4332] bg-[#1B4332] text-white hover:bg-[#143326]"
          }`}
        >
          <ChevronLeft size={14} className="mr-1" />
          Prev
        </button>
        <span className="text-xs font-medium text-[#252B27]">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={!hasNext}
          onClick={() => goTo(page + 1)}
          aria-label="Next page"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${
            !hasNext
              ? "border border-[#E5E1D8] text-[#999D94] bg-[#FAF8F5]"
              : "border-[#1B4332] bg-[#1B4332] text-white hover:bg-[#143326]"
          }`}
        >
          Next <ChevronRight size={14} className="ml-1" />
        </button>
      </div>
    </div>
  );
}
