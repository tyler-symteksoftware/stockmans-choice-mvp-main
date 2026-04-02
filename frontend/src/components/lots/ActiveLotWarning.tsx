"use client";

import { cn } from "@/lib/utils/cn";

export interface ActiveLotWarningProps {
  className?: string;
}

/**
 * Warning banner shown when editing an active lot.
 * "Editing this lot will notify all bidders with active bids."
 */
export function ActiveLotWarning({ className }: ActiveLotWarningProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-center gap-3 rounded-none border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900",
        className
      )}
    >
      <svg
        className="h-5 w-5 shrink-0 text-amber-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      <p className="font-medium">
        Editing this lot will notify all bidders with active bids.
      </p>
    </div>
  );
}
