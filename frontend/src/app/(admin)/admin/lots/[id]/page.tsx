"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { getLotById } from "@/lib/api/lots";
import type { Lot } from "@/lib/types";
import { extractBadges } from "@/lib/types";
import { LotNotesSection } from "@/components/lots/LotNotesSection";
import { ROUTES } from "@/lib/constants/routes";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { typography } from "@/styles/tokens";

export default function AdminLotDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";
  const numericId = id ? Number(id) : NaN;

  const [lot, setLot] = useState<Lot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (Number.isNaN(numericId)) {
      setLot(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getLotById(numericId)
      .then(setLot)
      .catch(() => setLot(null))
      .finally(() => setLoading(false));
  }, [numericId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-none border border-[var(--border)] bg-white p-12 text-center">
        <p className="text-sm text-[var(--ink-muted)]">Loading lot…</p>
      </div>
    );
  }

  if (!lot) {
    return (
      <div className="flex flex-col items-center justify-center rounded-none border border-[var(--border)] bg-white p-12 text-center">
        <h1 className={typography.pageTitle}>Lot Not Found</h1>
        <h2 className={typography.pageSubtitle}>
          No lot exists with ID &quot;{id}&quot;.
        </h2>
        <Link
          href={ROUTES.adminLots}
          className="mt-6 text-sm font-medium text-[var(--primary)] hover:underline"
        >
          Back to Lots
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href={ROUTES.adminLots}
          className="text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          ← Back to Lots
        </Link>
      </div>

      <div>
        <h1 className={typography.pageTitle}>Lot Detail</h1>
        <h2 className={typography.pageSubtitle}>
          {formatLotDisplayTitle(lot.id)} — {lot.status}
        </h2>
      </div>

      {extractBadges(lot).length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-[var(--ink)]">Badges</h2>
          <div className="flex flex-wrap gap-2">
            {extractBadges(lot).map((badge) => (
              <span
                key={badge.id}
                className="inline-flex items-center gap-1.5 rounded-none border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-1"
              >
                <DetailBadgeIcon src={badge.imageUrl} alt={badge.name} />
                <span className="text-xs font-medium text-[var(--ink)]">
                  {badge.name}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-sm text-[var(--ink-muted)]">
        Photo gallery, video, attributes, bid history, and post-close status — to
        be implemented.
      </p>

      <LotNotesSection lotId={lot.id} />
    </div>
  );
}

function DetailBadgeIcon({ src, alt }: { src: string; alt: string }) {
  const [svgContent, setSvgContent] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load SVG");
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setSvgContent(text);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [src]);

  if (!svgContent) return null;

  return (
    <span
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
      role="img"
      aria-label={alt}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
}
