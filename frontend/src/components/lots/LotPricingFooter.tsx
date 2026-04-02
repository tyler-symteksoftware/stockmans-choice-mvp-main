"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import type { Lot } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import { Button } from "@/components/ui";
import { formatCurrency } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { lotBidActionButtonClass } from "@/styles/uiVariants";

const lotBrowseActionButtonClass = cn(
  lotBidActionButtonClass,
  "min-w-[6rem] w-auto !px-3 !py-1 text-base font-bold uppercase tracking-wide",
  "border-0 bg-white !text-[#BB771D] shadow-sm hover:bg-white/90 focus-visible:ring-[#BB771D]"
);

export interface LotPricingFooterProps {
  lot: Lot;
  onBid: (lot: Lot) => void;
  canBid?: boolean;
  isCurrentUserHighestBidder?: boolean;
  /** When true, prevent clicks from bubbling (browse card). */
  stopPropagationOnActions?: boolean;
}

/** Dark bar with Bid / Ask + Bid Now — matches browse lot cards. */
export function LotPricingFooter({
  lot,
  onBid,
  canBid = true,
  isCurrentUserHighestBidder = false,
  stopPropagationOnActions = false,
}: LotPricingFooterProps) {
  // Flash the price green when it changes
  const prevPriceRef = useRef(lot.currentPrice);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (prevPriceRef.current !== lot.currentPrice && prevPriceRef.current != null) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 1200);
      return () => clearTimeout(timer);
    }
    prevPriceRef.current = lot.currentPrice;
  }, [lot.currentPrice]);

  // Reset ref after flash completes
  useEffect(() => {
    if (!isFlashing) {
      prevPriceRef.current = lot.currentPrice;
    }
  }, [isFlashing, lot.currentPrice]);

  const wrapClick =
    (fn: () => void) => (e: MouseEvent) => {
      if (stopPropagationOnActions) {
        e.preventDefault();
        e.stopPropagation();
      }
      fn();
    };

  return (
    <div className="mt-auto bg-[#3d3d3a] px-3 py-2">
      {lot.status === LOT_LIFECYCLE_STATUS.CLOSED ||
      lot.status === LOT_LIFECYCLE_STATUS.PENDING_CLOSE ? (
        <p className="text-center text-base font-bold text-white">
          Sale closed
        </p>
      ) : (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <div className="min-w-0 justify-self-start">
            {lot.currentPrice != null && (
              <span className="text-base font-bold">
                <span className="text-white">Bid: </span>
                <span className={isFlashing ? "animate-price-flash" : "text-[#E6CC98]"}>
                  {formatCurrency(lot.currentPrice)}
                </span>
              </span>
            )}
          </div>
          <div className="flex min-w-0 justify-center px-2">
            {lot.buyNowPrice != null && (
              <span className="whitespace-nowrap text-base font-bold text-white">
                Ask: {formatCurrency(lot.buyNowPrice)}
              </span>
            )}
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={lotBrowseActionButtonClass}
              disabled={!canBid || isCurrentUserHighestBidder}
              onClick={wrapClick(() => onBid(lot))}
            >
              Bid now
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
