"use client";

import { cn } from "@/lib/utils/cn";
import {
  paginationNav,
  paginationButton,
  paginationLabel,
} from "@/styles/uiVariants";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  /** Override button label (e.g. browse toolbar). */
  prevLabel?: string;
  nextLabel?: string;
  /** When false, hide "Page X of Y". */
  showPageIndicator?: boolean;
  /** Extra classes for prev/next buttons. */
  buttonClassName?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
  prevLabel = "Previous",
  nextLabel = "Next",
  showPageIndicator = true,
  buttonClassName,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const prevDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= totalPages;

  return (
    <nav
      className={cn(paginationNav, className)}
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={prevDisabled}
        className={cn(paginationButton, buttonClassName)}
        aria-label="Previous page"
      >
        {prevLabel}
      </button>
      {showPageIndicator && (
        <span className={paginationLabel}>
          Page {currentPage} of {totalPages}
        </span>
      )}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={nextDisabled}
        className={cn(paginationButton, buttonClassName)}
        aria-label="Next page"
      >
        {nextLabel}
      </button>
    </nav>
  );
}
