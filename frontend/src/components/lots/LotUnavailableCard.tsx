"use client";

import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { LotSaveStarButton } from "./LotSaveStarButton";
import { cn } from "@/lib/utils/cn";
import { lotCard } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";

export interface LotUnavailableCardProps {
  lotId: number;
  /** Saved in list; star removes from saved list */
  onUnsave: () => void;
  className?: string;
}

/** Placeholder when a saved lot id no longer exists in the catalog. */
export function LotUnavailableCard({
  lotId,
  onUnsave,
  className,
}: LotUnavailableCardProps) {
  return (
    <div
      className={cn(lotCard, "lg:min-h-[360px]", className)}
      role="article"
      aria-label={formatLotDisplayTitle(lotId)}
    >
      <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row lg:items-stretch">
        <div className="relative flex min-h-[280px] min-w-0 flex-1 flex-col border-[var(--border)] lg:border-r">
          <div className="flex min-w-0 border-b border-[var(--border)]">
            <div className="flex shrink-0 items-center bg-[#3d3d3a] px-4 py-3 sm:px-5">
              <h2 className="text-base font-bold uppercase tracking-wide text-white">
                {formatLotDisplayTitle(lotId)}
              </h2>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 bg-[#e8d9c4] px-4 py-3 sm:flex-row sm:items-end sm:justify-end sm:px-5" />
          </div>
          <div className="flex flex-1 flex-col justify-center px-4 py-8 lg:px-5">
            <p className={cn(typography.body, "text-center font-medium text-[var(--ink-muted)]")}>
              Lot No Longer Available
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-2 right-2 z-10">
            <LotSaveStarButton
              saved
              onToggle={onUnsave}
              className="pointer-events-auto"
            />
          </div>
        </div>
        <div className="flex w-full min-w-0 shrink-0 flex-col border-t border-[var(--border)] bg-[var(--surface-muted)] lg:w-[min(100%,420px)] lg:max-w-[45%] lg:border-l lg:border-t-0">
          <div className="flex min-h-[200px] flex-1 items-center justify-center p-6 lg:min-h-[240px]">
            <span className="text-sm text-[var(--ink-muted)]">—</span>
          </div>
        </div>
      </div>
    </div>
  );
}
