"use client";

import { cn } from "@/lib/utils/cn";

export interface LotSaveStarButtonProps {
  saved: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
  /** Larger hit area on expanded view */
  size?: "md" | "lg";
}

/** Gold star outline (unsaved) / filled (saved); stops event propagation for parent card clicks. */
export function LotSaveStarButton({
  saved,
  onToggle,
  disabled,
  className,
  size = "md",
}: LotSaveStarButtonProps) {
  const dim = size === "lg" ? "size-8" : "size-7";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      className={cn(
        "inline-flex rounded-none p-1 text-[#b8860b] transition-opacity hover:opacity-90",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
        disabled && "pointer-events-none opacity-40",
        className
      )}
      aria-pressed={saved}
      aria-label={saved ? "Remove lot from saved" : "Save lot"}
    >
      <svg
        className={cn(dim, "shrink-0")}
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={saved ? 0 : 1.75}
        aria-hidden
      >
        <path
          strokeLinejoin="round"
          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.611l-4.725-2.885a.563.563 0 00-.586 0l-4.725 2.885a.562.562 0 01-.84-.611l1.285-5.385a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
        />
      </svg>
    </button>
  );
}
