"use client";

import { useState } from "react";
import type { Lot } from "@/lib/types";
import type { Territory } from "@/lib/types/territory";
import { cn } from "@/lib/utils/cn";
import { territoryManagerInline } from "./lotDetailsConstants";
import { HealthCertificateSpecsModal } from "./HealthCertificateSpecsModal";
import { formatLotLocationCityState } from "@/lib/utils/lotDisplay";


export interface LotDetailsFieldsProps {
  lot: Lot;
  territory: Territory | null;
  /** When set, limits comment lines (browse). Omit or `null` for full description (expanded). */
  commentLineClamp?: number | null;
  /** Browse card shows one-line TM; expanded hides this (uses full TM block). */
  showTerritoryManagerLine?: boolean;
  /** Browse lot card: tighter padding above the badge row under territory manager. */
  compactFooter?: boolean;
}

/** Shared inline fields: category, head count, age, location, health; preg/sire/comments column. */
export function LotDetailsFields({
  lot,
  territory,
  commentLineClamp = 6,
  showTerritoryManagerLine = true,
  compactFooter = false,
}: LotDetailsFieldsProps) {
  const [healthSpecsOpen, setHealthSpecsOpen] = useState(false);
  const territoryManagerLine = territory
    ? territoryManagerInline(territory)
    : null;

  const showCategory = Boolean(lot.category?.trim());
  const showHeadCount = lot.headCount != null;
  const showPregStatus = Boolean(lot.pregnancyStatus?.trim());
  const showPregnancySire = Boolean(lot.pregnancySire?.trim());
  const showAge = Boolean(lot.age?.trim());
  const locationDisplay = formatLotLocationCityState(lot);
  const showLocation = Boolean(locationDisplay);
  const hasComments = Boolean(lot.description?.trim());
  const hasRightColumn = showPregStatus || showPregnancySire || hasComments;

  const commentsClass =
    commentLineClamp == null
      ? "whitespace-pre-wrap"
      : "whitespace-pre-wrap line-clamp-6";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 px-4 pt-4 lg:px-5 lg:pt-5",
        compactFooter ? "pb-2 lg:pb-2" : "pb-4 lg:pb-5"
      )}
    >
      {lot.title?.trim() ? (
        <p className="text-lg font-bold leading-snug text-[var(--ink)]">
          {lot.title.trim()}
        </p>
      ) : null}
      <div
        className={cn(
          "grid gap-2 lg:items-start",
          hasRightColumn ? "lg:grid-cols-2" : "lg:grid-cols-1"
        )}
      >
        <div className="space-y-1 text-sm">
          {showCategory ? (
            <p>
              <span className="font-medium text-[var(--ink)]">Category: </span>
              <span className="text-[var(--ink-muted)]">
                {lot.category?.trim() ?? ""}
              </span>
            </p>
          ) : null}
          {showHeadCount ? (
            <p>
              <span className="font-medium text-[var(--ink)]">
                Number of Head:{" "}
              </span>
              <span className="text-[var(--ink-muted)]">{lot.headCount}</span>
            </p>
          ) : null}
          {showAge ? (
            <p>
              <span className="font-medium text-[var(--ink)]">Age: </span>
              <span className="text-[var(--ink-muted)]">
                {lot.age?.trim() ?? ""}
              </span>
            </p>
          ) : null}
          {showLocation ? (
            <p>
              <span className="font-medium text-[var(--ink)]">Location: </span>
              <span className="text-[var(--ink-muted)]">
                {locationDisplay}
              </span>
            </p>
          ) : null}
          <p>
            <span className="font-medium text-[var(--ink)]">
              Health Information:{" "}
            </span>
            <button
              type="button"
              className="cursor-pointer font-medium text-[#BB771D] underline hover:opacity-90"
              onClick={(e) => {
                e.stopPropagation();
                setHealthSpecsOpen(true);
              }}
            >
              Click Here
            </button>
          </p>
        </div>
        {hasRightColumn ? (
          <div className="min-w-0 space-y-2 text-sm leading-relaxed">
            {showPregStatus ? (
              <p>
                <span className="font-medium text-[var(--ink)]">
                  Preg Status:{" "}
                </span>
                <span className="text-[var(--ink-muted)]">
                  {lot.pregnancyStatus?.trim() ?? ""}
                </span>
              </p>
            ) : null}
            {showPregnancySire ? (
              <p>
                <span className="font-medium text-[var(--ink)]">
                  Pregnancy Sire:{" "}
                </span>
                <span className="text-[var(--ink-muted)]">
                  {lot.pregnancySire?.trim() ?? ""}
                </span>
              </p>
            ) : null}
            {hasComments ? (
              <p className="min-w-0">
                <span className="font-medium text-[var(--ink)]">
                  Comments:{" "}
                </span>
                <span className={cn("text-[var(--ink-muted)]", commentsClass)}>
                  {lot.description?.trim() ?? ""}
                </span>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      {showTerritoryManagerLine &&
        territory &&
        territoryManagerLine != null &&
        territoryManagerLine.length > 0 && (
          <p className="text-sm">
            <span className="font-medium text-[var(--ink)]">
              Territory Manager:{" "}
            </span>
            <span className="text-[var(--ink-muted)]">
              {territoryManagerLine}
            </span>
          </p>
        )}
      <HealthCertificateSpecsModal
        open={healthSpecsOpen}
        onClose={() => setHealthSpecsOpen(false)}
      />
    </div>
  );
}
