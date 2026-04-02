"use client";

import { useEffect, useState } from "react";
import { getBidsForLot } from "@/lib/api/bids";
import type { BidRecord } from "@/lib/types/lot";
import { formatCurrency } from "@/lib/utils/format";
import { typography } from "@/styles/tokens";
import { cn } from "@/lib/utils/cn";

export interface BidHistoryProps {
  lotId: number;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BidHistory({ lotId }: BidHistoryProps) {
  const [bids, setBids] = useState<BidRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getBidsForLot(lotId)
      .then((data) => {
        if (!cancelled) setBids(data);
      })
      .catch(() => {
        if (!cancelled) setBids([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lotId]);

  if (loading) {
    return <p className={typography.bodyMuted}>Loading bid history...</p>;
  }

  if (bids.length === 0) {
    return <p className={typography.bodyMuted}>No bids yet</p>;
  }

  return (
    <div className="space-y-2">
      <h3 className={cn(typography.label, "text-sm")}>Bid History</h3>
      <div className="grid grid-cols-[auto_1fr_auto_auto] gap-x-4 gap-y-0" role="list">
        {bids.map((bid, i) => (
          <div
            key={bid.id}
            role="listitem"
            className={cn(
              typography.bodySm,
              "col-span-4 grid grid-cols-subgrid items-center rounded-none px-2 py-1",
              i % 2 === 0 && "bg-[var(--muted)]/30"
            )}
          >
            <span className="font-medium">{formatCurrency(bid.amount)}</span>
            <div />
            <span className={cn(typography.bodyMuted, "text-right")}>
              #B{bid.bidderId}
            </span>
            <span className={typography.bodyMuted}>
              {formatTimestamp(bid.createdAt)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
