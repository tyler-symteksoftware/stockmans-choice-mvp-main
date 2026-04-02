"use client";

interface ConnectionStatusIndicatorProps {
  visible: boolean;
}

export function ConnectionStatusIndicator({
  visible,
}: ConnectionStatusIndicatorProps) {
  if (!visible) return null;

  return (
    <div className="sticky top-0 z-10 flex items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-sm text-amber-800 shadow-sm">
      <svg
        className="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
        />
      </svg>
      Live updates temporarily unavailable
    </div>
  );
}
