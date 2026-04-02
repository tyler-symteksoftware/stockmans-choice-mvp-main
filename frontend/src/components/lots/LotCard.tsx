"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import type { Lot } from "@/lib/types";
import { extractBadges, LOT_LIFECYCLE_STATUS } from "@/lib/types";
import { ROUTES } from "@/lib/constants/routes";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { getRelativeTime } from "@/lib/utils/relativeTime";
import { getTerritoryById } from "@/lib/api/territories";
import type { Territory } from "@/lib/types/territory";
import { LotCardVideo } from "./LotCardVideo";
import { LotDetailsFields } from "./LotDetailsFields";
import { LotPricingFooter } from "./LotPricingFooter";
import { cn } from "@/lib/utils/cn";
import { lotCard } from "@/styles/uiVariants";
import { LotSaveStarButton } from "./LotSaveStarButton";

export interface LotCardProps {
  lot: Lot;
  onBid: (lot: Lot) => void;
  /** When false, Place Bid button is disabled (e.g. for admin). */
  canBid?: boolean;
  /** When true, show that the logged-in user is the current highest bidder. */
  isCurrentUserHighestBidder?: boolean;
  /** Show save star (bottom-right of details column). */
  showSaveStar?: boolean;
  saved?: boolean;
  onSaveToggle?: () => void;
  className?: string;
}

/** Browse card: two-tone header, details + badges left, video + pricing bar right. */
export function LotCard({
  lot,
  onBid,
  canBid = true,
  isCurrentUserHighestBidder = false,
  showSaveStar = false,
  saved = false,
  onSaveToggle,
  className,
}: LotCardProps) {
  const router = useRouter();
  const badges = extractBadges(lot);
  const expandHref = ROUTES.lotExpand(lot.id.toString());
  const documentLinks = (lot.mediaLinks ?? []).filter((m) => m.type === "document");

  const [territory, setTerritory] = useState<Territory | null>(null);
  useEffect(() => {
    if (!lot.territoryId) {
      setTerritory(null);
      return;
    }
    let cancelled = false;
    getTerritoryById(lot.territoryId)
      .then((t) => {
        if (!cancelled) setTerritory(t);
      })
      .catch(() => {
        if (!cancelled) setTerritory(null);
      });
    return () => {
      cancelled = true;
    };
  }, [lot.territoryId]);

  const handleCardClick = () => {
    router.push(expandHref);
  };

  return (
    <div className="bg-white p-[6px]">
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      className={cn(lotCard, "cursor-pointer lg:min-h-[320px]", className)}
      aria-label={`View details for ${formatLotDisplayTitle(lot.id)}`}
    >
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:items-stretch">
        <div className="flex min-h-[280px] min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 border-b border-[var(--border)]">
            <div className="flex shrink-0 items-center bg-[#3d3d3a] px-4 py-3 sm:px-5">
              <h2 className="text-base font-bold uppercase tracking-wide text-white">
                {formatLotDisplayTitle(lot.id)}
              </h2>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 bg-[#DBC599] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5">
              <p className="shrink-0 text-base font-bold text-[#3d2f24]">
                {lot.sellerName ?? lot.sellers?.name ?? "Unknown Seller"}
              </p>
              {isCurrentUserHighestBidder &&
                lot.status === LOT_LIFECYCLE_STATUS.ACTIVE && (
                  <p className="shrink-0 text-center text-xs font-medium text-[var(--page-heading-color)] sm:min-w-0 sm:flex-1">
                    You are the current highest bidder
                  </p>
                )}
              <span className="shrink-0 text-xs font-medium text-[#5c4d42]">
                Posted {getRelativeTime(lot.createdAt)}
              </span>
            </div>
          </div>
          <LotDetailsFields lot={lot} territory={territory} compactFooter />
          {(badges.length > 0 ||
            documentLinks.length > 0 ||
            showSaveStar) && (
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 pb-2 pt-2 lg:px-5">
              <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                {badges.map((badge) => (
                  <CardBadgeIcon key={badge.id} src={badge.imageUrl} alt={badge.name} />
                ))}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {documentLinks.length > 0 ? (
                  <p className="m-0 text-sm">
                    <span className="font-medium text-[var(--ink)]">Bull Papers: </span>
                    <a
                      href={documentLinks[0].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--primary)] underline hover:opacity-90"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Click Here
                    </a>
                  </p>
                ) : null}
                {showSaveStar && onSaveToggle ? (
                  <LotSaveStarButton saved={saved} onToggle={onSaveToggle} />
                ) : null}
              </div>
            </div>
          )}
        </div>

        <div
          className="flex w-full min-w-0 shrink-0 flex-col border-t border-[var(--border)] lg:w-[min(100%,420px)] lg:max-w-[45%] lg:border-t-0"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <LotCardVideo lot={lot} className="flex-1" />
          <LotPricingFooter
            lot={lot}
            onBid={onBid}
            canBid={canBid}
            isCurrentUserHighestBidder={isCurrentUserHighestBidder}
            stopPropagationOnActions
          />
        </div>
      </div>
    </div>
    </div>
  );
}

function CardBadgeIcon({ src, alt }: { src: string; alt: string }) {
  return (
    <img src={src} alt={alt} title={alt} className="h-10 w-auto" />
  );
}
