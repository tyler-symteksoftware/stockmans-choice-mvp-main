"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Lot, Vaccine } from "@/lib/types";
import { extractBadges, LOT_LIFECYCLE_STATUS } from "@/lib/types";
import type { Territory } from "@/lib/types/territory";
import { getTerritoryById } from "@/lib/api/territories";
import { getVaccinesForLot } from "@/lib/api/vaccines";
import { ROUTES } from "@/lib/constants/routes";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { getRelativeTime } from "@/lib/utils/relativeTime";
import { BidHistory } from "./BidHistory";
import { LotCardVideo } from "./LotCardVideo";
import { LotDetailsFields } from "./LotDetailsFields";
import { LotPricingFooter } from "./LotPricingFooter";
import { cn } from "@/lib/utils/cn";
import { linkPrimary, lotCard } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";
import { LotSaveStarButton } from "./LotSaveStarButton";

export interface ExpandedLotViewProps {
  lot: Lot;
  onBid: (lot: Lot) => void;
  canBid?: boolean;
  isCurrentUserHighestBidder?: boolean;
  /** When true, show the Bid History section below the card (admin only). */
  showBidHistory?: boolean;
  showSaveStar?: boolean;
  saved?: boolean;
  onSaveToggle?: () => void;
  className?: string;
}

/** Same shell as browse LotCard: two-tone header, shared fields, video + documents + pricing bar. */
export function ExpandedLotView({
  lot,
  onBid,
  canBid = true,
  isCurrentUserHighestBidder = false,
  showBidHistory = false,
  showSaveStar = false,
  saved = false,
  onSaveToggle,
  className,
}: ExpandedLotViewProps) {
  const badges = extractBadges(lot);
  const documentLinks = (lot.mediaLinks ?? []).filter((m) => m.type === "document");

  const [territory, setTerritory] = useState<Territory | null>(null);
  useEffect(() => {
    if (lot.territoryId) {
      getTerritoryById(lot.territoryId)
        .then(setTerritory)
        .catch(() => setTerritory(null));
    } else {
      setTerritory(null);
    }
  }, [lot.territoryId]);

  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  useEffect(() => {
    getVaccinesForLot(lot.id)
      .then(setVaccines)
      .catch(() => setVaccines([]));
  }, [lot.id]);

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-wrap items-center gap-4">
        <Link href={ROUTES.home} className={typography.linkMuted}>
          ← Back to catalog
        </Link>
      </div>

      <div className={cn(lotCard, "lg:min-h-[360px]")}>
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:items-stretch">
          <div className="flex min-h-[280px] min-w-0 flex-1 flex-col border-[var(--border)] lg:border-r">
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

            <LotDetailsFields
              lot={lot}
              territory={territory}
              commentLineClamp={null}
              showTerritoryManagerLine={false}
            />

            {vaccines.length > 0 && (
              <div className="px-4 pb-4 lg:px-5">
                <p className={cn(typography.label, "mb-1")}>Vaccines</p>
                <div className="flex flex-wrap gap-2">
                  {vaccines.map((v) => (
                    <span
                      key={v.id}
                      className="inline-block rounded-none border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                    >
                      {v.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {territory &&
              (territory.managerName ||
                territory.managerEmail ||
                territory.managerPhone) && (
                <div
                  className={cn(
                    "mx-4 mb-4 p-4 lg:mx-5"
                  )}
                >
                  <p className={cn(typography.label, "mb-2")}>
                    Territory Manager
                  </p>
                  <div className="flex items-start gap-3">
                    {territory.managerPhoto && (
                      <img
                        src={territory.managerPhoto}
                        alt=""
                        className="h-18 w-18 rounded-none border border-[var(--border)] object-cover"
                      />
                    )}
                    <div className="space-y-0.5">
                      {territory.managerName && (
                        <p className={typography.body}>{territory.managerName}</p>
                      )}
                      {territory.managerEmail && (
                        <p className={typography.bodySm}>
                          <a
                            href={`mailto:${territory.managerEmail}`}
                            className={linkPrimary}
                          >
                            {territory.managerEmail}
                          </a>
                        </p>
                      )}
                      {territory.managerPhone && (
                        <p className={typography.bodySm}>
                          <a
                            href={`tel:${territory.managerPhone}`}
                            className={linkPrimary}
                          >
                            {territory.managerPhone}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            <div className="flex-1" />
            {(badges.length > 0 ||
              documentLinks.length > 0 ||
              showSaveStar) && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 pb-4 pt-2 lg:px-5">
                <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                  {badges.map((badge) => (
                    <BadgeImg key={badge.id} src={badge.imageUrl} alt={badge.name} />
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
                      >
                        Click Here
                      </a>
                    </p>
                  ) : null}
                  {showSaveStar && onSaveToggle ? (
                    <LotSaveStarButton
                      saved={saved}
                      onToggle={onSaveToggle}
                      size="lg"
                    />
                  ) : null}
                </div>
              </div>
            )}
          </div>

          <div className="flex w-full min-w-0 shrink-0 flex-col border-t border-[var(--border)] lg:w-[min(100%,480px)] lg:max-w-[48%] lg:border-l lg:border-t-0">
            <LotCardVideo lot={lot} size="expanded" className="flex-1" />
            <LotPricingFooter
              lot={lot}
              onBid={onBid}
              canBid={canBid}
              isCurrentUserHighestBidder={isCurrentUserHighestBidder}
            />
          </div>
        </div>
      </div>

      {showBidHistory && (
        <div
          className={cn(
            "rounded-none border border-[var(--border)] bg-white p-6 shadow-sm"
          )}
        >
          <BidHistory lotId={lot.id} />
        </div>
      )}
    </div>
  );
}

function BadgeImg({ src, alt }: { src: string; alt: string }) {
  return (
    <img src={src} alt={alt} title={alt} className="h-10 w-auto" />
  );
}
