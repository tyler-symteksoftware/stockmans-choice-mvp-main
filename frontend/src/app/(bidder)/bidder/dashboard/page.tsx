"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getBidsForBidder } from "@/lib/api/bids";
import { getLotById } from "@/lib/api/lots";
import type { BidRecord } from "@/lib/types/lot";
import type { Lot } from "@/lib/types";
import { ROUTES } from "@/lib/constants/routes";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { formatCurrency } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { AccountDetailsCard } from "@/components/bidder/AccountDetailsCard";
import { typography } from "@/styles/tokens";
import { cn } from "@/lib/utils/cn";
import { cardVariants } from "@/styles/uiVariants";

interface LotBids {
  lot: Lot;
  bids: BidRecord[];
  isHighestBidder: boolean;
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function BidderDashboardPage() {
  const { user } = useAuth();
  const [lotBids, setLotBids] = useState<LotBids[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bidderNumber = user?.bidderNumber;
    if (bidderNumber == null) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchData() {
      try {
        const bids = await getBidsForBidder(bidderNumber!);
        if (cancelled) return;

        // Group bids by lot
        const byLot = new Map<number, BidRecord[]>();
        for (const bid of bids) {
          const existing = byLot.get(bid.lotId) ?? [];
          existing.push(bid);
          byLot.set(bid.lotId, existing);
        }

        // Fetch lot details for each lot
        const results: LotBids[] = [];
        for (const [lotId, lotBidsList] of byLot) {
          const lot = await getLotById(lotId);
          if (lot && !cancelled) {
            results.push({
              lot,
              bids: lotBidsList,
              isHighestBidder: lot.winningBidderId === bidderNumber,
            });
          }
        }

        if (!cancelled) setLotBids(results);
      } catch {
        if (!cancelled) setLotBids([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [user?.bidderNumber]);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className={typography.pageTitle}>My Dashboard</h1>
        {user && <AccountDetailsCard user={user} />}
        <p className={typography.bodyMuted}>Loading your bids...</p>
      </div>
    );
  }

  if (lotBids.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className={typography.pageTitle}>My Dashboard</h1>
        {user && <AccountDetailsCard user={user} />}
        <p className={typography.bodyMuted}>
          You haven&apos;t placed any bids yet. Browse the{" "}
          <Link href={ROUTES.home} className="font-medium text-[var(--primary)] hover:underline">
            lot catalog
          </Link>{" "}
          to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className={typography.pageTitle}>My Dashboard</h1>
      <h2 className={typography.pageSubtitle}>
        Your bids across all lots.
      </h2>

      {user && <AccountDetailsCard user={user} />}

      <div className="space-y-4">
        {lotBids.map(({ lot, bids, isHighestBidder }) => (
          <div key={lot.id} className={cn("p-4 sm:p-6", cardVariants.default)}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link
                  href={ROUTES.lotExpand(String(lot.id))}
                  className="text-lg font-semibold text-[var(--ink)] hover:underline"
                >
                  {formatLotDisplayTitle(lot.id)}
                </Link>
                <div className="mt-1 flex items-center gap-3">
                  <Badge lotStatus={lot.status} />
                  {lot.currentPrice != null && (
                    <span className={typography.bodySm}>
                      Current: {formatCurrency(lot.currentPrice)}
                    </span>
                  )}
                </div>
              </div>
              {isHighestBidder && (
                <span className={cn(typography.bodySm, "font-medium text-[var(--primary)]")}>
                  Highest bidder
                </span>
              )}
            </div>

            <div className="mt-4 space-y-1">
              <p className={cn(typography.label, "text-xs")}>Your bids</p>
              {bids.map((bid) => (
                <div
                  key={bid.id}
                  className={cn(
                    typography.bodySm,
                    "flex items-center justify-between gap-4 rounded-none px-2 py-1",
                    "odd:bg-[var(--muted)]/30"
                  )}
                >
                  <span className="font-medium">{formatCurrency(bid.amount)}</span>
                  <span className={typography.bodyMuted}>
                    {formatTimestamp(bid.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
