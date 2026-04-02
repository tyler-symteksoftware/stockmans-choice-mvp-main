"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import type { Lot } from "@/lib/types";
import { ViewLotsContent } from "@/components/lots/ViewLotsContent";
import { getPublicLots } from "@/lib/api/lots";

const CLOSED_HIDDEN_AFTER_DAYS = 14;

/** Filter lots for public landing: only active, pending_close, and closed (hiding closed older than 14 days). Sort order is handled server-side. */
function filterPublicLots(lots: Lot[]): Lot[] {
  const now = Date.now();
  const cutoff = CLOSED_HIDDEN_AFTER_DAYS * 24 * 60 * 60 * 1000;
  return lots.filter((lot) => {
    if (
      lot.status !== LOT_LIFECYCLE_STATUS.ACTIVE &&
      lot.status !== LOT_LIFECYCLE_STATUS.PENDING_CLOSE &&
      lot.status !== LOT_LIFECYCLE_STATUS.CLOSED
    ) {
      return false;
    }
    const closedAt =
      (lot as Lot & { closedAt?: string | null }).closedAt ?? lot.endsAt;
    if (lot.status === LOT_LIFECYCLE_STATUS.CLOSED && closedAt) {
      if (now - new Date(closedAt).getTime() > cutoff) return false;
    }
    return true;
  });
}

function CatalogFooter() {
  return (
    <footer className="py-8 bg-[#171200]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-[var(--header-text)]">
          © {new Date().getFullYear()} Stockmans Choice Auction. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function HomePageContent() {
  const searchParams = useSearchParams();
  const { isLoading: authLoading } = useAuth();
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLots = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getPublicLots();
      setLots(filterPublicLots(data));
    } catch {
      if (!silent) setError("Failed to load lots");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Wait for auth to finish restoring session (e.g. from refresh token) before
  // fetching lots, so the API client has the bearer token when the user is logged in.
  useEffect(() => {
    if (authLoading) return;
    loadLots();
  }, [authLoading, loadLots]);

  const lotParam = searchParams.get("lot");
  const hasExpandedLotInCatalog =
    lotParam != null &&
    lots.some(
      (l) => String(l.id) === lotParam || l.id === Number(lotParam)
    );
  const showCatalogFooter = !hasExpandedLotInCatalog;

  if (loading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-[40vh] flex-1 items-center justify-center">
          <span className="text-[var(--ink-muted)]">Loading lots…</span>
        </div>
        <CatalogFooter />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-[40vh] flex-1 items-center justify-center">
          <span className="text-[var(--ink-muted)]">{error}</span>
        </div>
        <CatalogFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ViewLotsContent lots={lots} onRefreshLots={() => loadLots(true)} />
      {showCatalogFooter && <CatalogFooter />}
    </div>
  );
}

function HomePageSuspenseFallback() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-[40vh] flex-1 items-center justify-center">
        <span className="text-[var(--ink-muted)]">Loading lots…</span>
      </div>
      <CatalogFooter />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomePageSuspenseFallback />}>
      <HomePageContent />
    </Suspense>
  );
}
