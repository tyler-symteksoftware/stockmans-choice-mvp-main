"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import type { Lot } from "@/lib/types";
import { getBidsForLot } from "@/lib/api/bids";
import { getLotById } from "@/lib/api/lots";
import { ROUTES } from "@/lib/constants/routes";
import { useBidderSavedLots } from "@/hooks/useBidderSavedLots";
import {
  DEFAULT_LOT_FILTERS,
  filterLots,
  getCategoryFilterOptions,
  getFilterOptions,
  LotFilterPanel,
  type LotFiltersState,
} from "./LotFilterPanel";
import { ExpandedLotView } from "./ExpandedLotView";
import { LotCard } from "./LotCard";
import { LotUnavailableCard } from "./LotUnavailableCard";
import { Pagination } from "@/components/ui/Pagination";
import { PageContainer } from "@/components/layout";
import { BidModal } from "./BidModal";
import { typography } from "@/styles/tokens";
import { emptyStateBox } from "@/styles/uiVariants";
import { cn } from "@/lib/utils/cn";
import { useLotRealtime, type LotRealtimeChanges } from "@/hooks/useLotRealtime";
import { ConnectionStatusIndicator } from "./ConnectionStatusIndicator";

const PAGE_SIZE = 10;

export type SavedLotEntry = { lotId: number; lot: Lot | null };

export interface ViewLotsContentProps {
  /** Browse catalog lots; ignored when `catalogVariant` is `saved` (lots come from saved IDs). */
  lots: Lot[];
  onRefreshLots?: () => void;
  /** `browse` uses catalog lots; `saved` loads rows from the bidder profile. */
  catalogVariant?: "browse" | "saved";
}

export function ViewLotsContent({
  lots: browseLots,
  onRefreshLots,
  catalogVariant = "browse",
}: ViewLotsContentProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, role, user } = useAuth();
  const { openLoginModal } = useAuthModal();
  const {
    savedLotIds,
    toggleSaved,
    isSaved,
    loading: savedIdsLoading,
  } = useBidderSavedLots();

  const [savedRows, setSavedRows] = useState<SavedLotEntry[]>([]);
  const [savedRowsLoading, setSavedRowsLoading] = useState(false);
  const [savedRowsFetchGen, setSavedRowsFetchGen] = useState(0);

  const isSavedCatalog = catalogVariant === "saved";

  useEffect(() => {
    if (!isSavedCatalog) {
      setSavedRows([]);
      return;
    }
    if (savedIdsLoading) return;
    let cancelled = false;
    setSavedRowsLoading(true);
    (async () => {
      try {
        const rows: SavedLotEntry[] = await Promise.all(
          savedLotIds.map(async (lotId) => ({
            lotId,
            lot: await getLotById(lotId),
          }))
        );
        if (!cancelled) setSavedRows(rows);
      } catch {
        if (!cancelled) setSavedRows([]);
      } finally {
        if (!cancelled) setSavedRowsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isSavedCatalog, savedLotIds, savedIdsLoading, savedRowsFetchGen]);

  const lots = isSavedCatalog
    ? savedRows.filter((r) => r.lot && r.lot.status === "active").map((r) => r.lot!)
    : browseLots;

  const savedOrderedEntries = isSavedCatalog ? savedRows : null;

  const [filters, setFilters] = useState<LotFiltersState>(DEFAULT_LOT_FILTERS);
  const [page, setPage] = useState(1);
  const [bidModalLot, setBidModalLot] = useState<Lot | null>(null);
  const [localBidOverrides, setLocalBidOverrides] = useState<Record<string, number>>({});
  const [highestBidderByLotId, setHighestBidderByLotId] = useState<Record<number, number>>({});
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const browseTopRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollToTopRef = useRef(false);

  const filteredLots = useMemo(
    () => filterLots(lots, filters),
    [lots, filters]
  );

  const filteredSavedEntries = useMemo(() => {
    if (!isSavedCatalog) return null;
    if (!savedOrderedEntries?.length) return [];
    return savedOrderedEntries.filter((row) => {
      if (!row.lot) return true;
      if (row.lot.status !== "active") return false;
      return filterLots([row.lot], filters).length > 0;
    });
  }, [isSavedCatalog, savedOrderedEntries, filters]);

  const listLength = isSavedCatalog
    ? (filteredSavedEntries?.length ?? 0)
    : filteredLots.length;

  const totalPages = Math.max(1, Math.ceil(listLength / PAGE_SIZE));

  const paginatedSavedEntries = useMemo(() => {
    if (!isSavedCatalog || filteredSavedEntries == null) return null;
    const start = (page - 1) * PAGE_SIZE;
    return filteredSavedEntries.slice(start, start + PAGE_SIZE);
  }, [isSavedCatalog, filteredSavedEntries, page]);

  const paginatedLots = useMemo(() => {
    if (isSavedCatalog) return [];
    const start = (page - 1) * PAGE_SIZE;
    return filteredLots.slice(start, start + PAGE_SIZE);
  }, [isSavedCatalog, filteredLots, page]);

  const effectiveLots = useMemo(
    () =>
      paginatedLots.map((l) => ({
        ...l,
        currentPrice: localBidOverrides[l.id] ?? l.currentPrice,
      })),
    [paginatedLots, localBidOverrides]
  );

  const expandedLotId = searchParams.get("lot");
  const expandedLot = useMemo(
    () =>
      lots.find(
        (l) =>
          String(l.id) === expandedLotId || l.id === Number(expandedLotId)
      ) ?? null,
    [lots, expandedLotId]
  );

  const expandedLotWithOverride = useMemo(() => {
    if (!expandedLot) return null;
    return {
      ...expandedLot,
      currentPrice: localBidOverrides[expandedLot.id] ?? expandedLot.currentPrice,
    };
  }, [expandedLot, localBidOverrides]);

  const categoryOptions = useMemo(() => getCategoryFilterOptions(), []);

  const { locationOptions } = useMemo(() => {
    const opts = getFilterOptions(lots ?? []);
    return {
      locationOptions: opts.locationOptions ?? [],
    };
  }, [lots]);

  function handleBid(lot: Lot) {
    if (role === "admin") return;
    if (!isAuthenticated) {
      openLoginModal((u) => {
        if (u.role === "bidder") setBidModalLot(lot);
      });
      return;
    }
    setBidModalLot(lot);
  }

  const handleLotSaveToggle = useCallback(
    (lotId: number) => {
      if (role === "admin") return;
      if (!isAuthenticated) {
        openLoginModal();
        return;
      }
      if (role === "bidder") {
        void toggleSaved(lotId);
      }
    },
    [role, isAuthenticated, openLoginModal, toggleSaved]
  );

  function handleBidSuccess(newCurrentBid: number) {
    if (bidModalLot && user?.bidderNumber != null) {
      setLocalBidOverrides((prev) => ({
        ...prev,
        [bidModalLot.id]: newCurrentBid,
      }));
      setHighestBidderByLotId((prev) => ({
        ...prev,
        [bidModalLot.id]: user.bidderNumber!,
      }));
    }
    if (isSavedCatalog) setSavedRowsFetchGen((g) => g + 1);
  }

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
    shouldScrollToTopRef.current = true;
  }, []);

  useEffect(() => {
    if (!shouldScrollToTopRef.current) return;

    shouldScrollToTopRef.current = false;
    browseTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [page]);

  const visibleLotIds = useMemo(() => {
    const ids = new Set<number>();
    if (isSavedCatalog && paginatedSavedEntries) {
      paginatedSavedEntries.forEach((row) => {
        if (row.lot) ids.add(row.lot.id);
      });
    } else {
      paginatedLots.forEach((l) => ids.add(l.id));
    }
    if (expandedLot) ids.add(expandedLot.id);
    return Array.from(ids);
  }, [isSavedCatalog, paginatedSavedEntries, paginatedLots, expandedLot]);

  // --- Realtime bid updates ---
  const refreshGuardRef = useRef(false);

  const handleRealtimeLotUpdate = useCallback(
    (lotId: number, changes: LotRealtimeChanges) => {
      setLocalBidOverrides((prev) => ({
        ...prev,
        [lotId]: Math.max(changes.currentPrice, prev[lotId] ?? 0),
      }));
      setHighestBidderByLotId((prev) => ({
        ...prev,
        [lotId]: changes.winningBidderId as unknown as number,
      }));

      // If status changed, trigger a full refetch (debounced)
      if (changes.status === "pending_close" || changes.status === "closed") {
        if (!refreshGuardRef.current) {
          refreshGuardRef.current = true;
          onRefreshLots?.();
          setTimeout(() => {
            refreshGuardRef.current = false;
          }, 2000);
        }
      }
    },
    [onRefreshLots]
  );

  const { isDisconnectedLong } = useLotRealtime({
    visibleLotIds,
    onLotUpdate: handleRealtimeLotUpdate,
    onReconnect: onRefreshLots,
    enabled: true,
  });

  const isBidder = role === "bidder" && user?.bidderNumber != null;

  useEffect(() => {
    if (!isBidder || visibleLotIds.length === 0) {
      if (!isBidder) setHighestBidderByLotId({});
      return;
    }
    let cancelled = false;
    Promise.all(
      visibleLotIds.map((lotId) =>
        getBidsForLot(lotId).then((bids) => {
          const top =
            bids.length > 0
              ? bids.reduce((best, b) => (b.amount > best.amount ? b : best), bids[0])
              : null;
          return { lotId, highestBidderId: top?.bidderId ?? null };
        })
      )
    ).then((results) => {
      if (cancelled) return;
      setHighestBidderByLotId((prev) => {
        const next = { ...prev };
        results.forEach(({ lotId, highestBidderId }) => {
          if (highestBidderId != null) next[lotId] = highestBidderId;
        });
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [isBidder, visibleLotIds]);

  const isCurrentUserHighestBidder = useCallback(
    (lotId: number) =>
      user?.bidderNumber != null && highestBidderByLotId[lotId] === user.bidderNumber,
    [user?.bidderNumber, highestBidderByLotId]
  );

  const handleMySavedLots = useCallback(() => {
    if (role === "admin") return;
    if (!isAuthenticated) {
      openLoginModal((u) => {
        if (u.role === "bidder") router.push(ROUTES.bidderSavedLots);
      });
      return;
    }
    if (role === "bidder") router.push(ROUTES.bidderSavedLots);
  }, [role, isAuthenticated, openLoginModal, router]);

  const showMySavedLotsLink = catalogVariant === "browse";

  const filterTotalCount = isSavedCatalog
    ? (savedOrderedEntries?.length ?? 0)
    : browseLots.length;
  const filterResultCount = listLength;

  const catalogLoading = savedIdsLoading || (isSavedCatalog && savedRowsLoading);
  const hasRows = listLength > 0;
  const showNoSavedMessage =
    isSavedCatalog && !catalogLoading && savedLotIds.length === 0;
  const showBrowseEmptyMessage =
    !catalogLoading && !isSavedCatalog && browseLots.length === 0;
  const showFilterEmptyMessage =
    !catalogLoading &&
    !hasRows &&
    !showNoSavedMessage &&
    !showBrowseEmptyMessage;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ConnectionStatusIndicator visible={isDisconnectedLong} />
      {expandedLotId && expandedLotWithOverride ? (
        <div className="min-h-0 flex-1 bg-[var(--background-warm)]">
          <PageContainer>
            <ExpandedLotView
              lot={expandedLotWithOverride}
              onBid={handleBid}
              canBid={role !== "admin"}
              isCurrentUserHighestBidder={
                expandedLotWithOverride
                  ? isCurrentUserHighestBidder(expandedLotWithOverride.id)
                  : false
              }
              showBidHistory={role === "admin"}
              showSaveStar
              saved={isSaved(expandedLotWithOverride.id)}
              onSaveToggle={() =>
                handleLotSaveToggle(expandedLotWithOverride.id)
              }
            />
          </PageContainer>
        </div>
      ) : (
        <div ref={browseTopRef} className="min-h-0 flex-1 bg-[var(--background-warm)]">
          <header>
            <div className="mx-auto max-w-7xl px-4 py-8 text-center sm:px-6 lg:px-8">
              <h1 className={cn(
                isSavedCatalog
                  ? cn(typography.pageTitleLg, "text-center")
                  : "block text-center font-['adineue_PRO',sans-serif] text-[43.8125px] font-bold leading-[52.575px] tracking-[0.05em] text-[rgb(115,56,22)] antialiased"
              )}>
                {isSavedCatalog ? "My Saved Lots" : "STOCKMANS CORNER"}
              </h1>
              {!isSavedCatalog && (
                <h2 className="mt-3 block text-center font-['adineue_PRO',sans-serif] text-[26.5688px] font-bold leading-[31.8825px] text-[rgb(23,18,0)] antialiased">
                  Your 24/7 Marketplace for Premium Breeding Stock
                </h2>
              )}
            </div>
          </header>

          <PageContainer withPaddingY={false} className="py-2">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  id="browse-filter-toggle"
                  aria-expanded={showSearchPanel}
                  aria-controls={showSearchPanel ? "browse-search-panel" : undefined}
                  onClick={() => setShowSearchPanel((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-none px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white shadow-sm transition-colors",
                    "bg-[#BB771D] hover:bg-[var(--primary-hover)]",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
                  )}
                >
                  <svg
                    className="size-5 shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                    />
                  </svg>
                  Filter
                </button>
                <div className="flex flex-wrap items-center justify-end gap-4 sm:gap-6">
                  {showMySavedLotsLink && (
                    <button
                      type="button"
                      onClick={handleMySavedLots}
                      aria-disabled={role === "admin"}
                      className={cn(
                        "inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)]",
                        "hover:text-[var(--primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
                        role === "admin" &&
                          "cursor-default hover:text-[var(--ink)]"
                      )}
                    >
                      My Saved Lots
                      <svg
                        className="size-5 text-[#b8860b]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        aria-hidden
                      >
                        <path
                          strokeLinejoin="round"
                          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.611l-4.725-2.885a.563.563 0 00-.586 0l-4.725 2.885a.562.562 0 01-.84-.611l1.285-5.385a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                        />
                      </svg>
                    </button>
                  )}
                  {listLength > 0 && (
                    <Pagination
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                      prevLabel="< Prev"
                      nextLabel="Next >"
                      showPageIndicator={false}
                      className="justify-end"
                      buttonClassName="font-semibold text-[var(--color-status-closed-text)]"
                    />
                  )}
                </div>
              </div>

              <div
                className={cn(
                  "flex flex-col gap-8 lg:items-start",
                  showSearchPanel ? "lg:flex-row lg:gap-6" : "lg:flex-row"
                )}
              >
                {showSearchPanel && (
                  <div
                    id="browse-search-panel"
                    className="w-full shrink-0 lg:w-64"
                  >
                    <LotFilterPanel
                      filters={filters}
                      onFiltersChange={(f) => {
                        setFilters(f);
                        setPage(1);
                      }}
                      categoryOptions={categoryOptions}
                      locationOptions={locationOptions}
                      resultCount={filterResultCount}
                      totalCount={filterTotalCount}
                      hideStatus={isSavedCatalog}
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-6">
                  {catalogLoading ? (
                    <div className={emptyStateBox} role="status">
                      <p className={typography.bodyMuted}>Loading…</p>
                    </div>
                  ) : !hasRows ? (
                    <div className={emptyStateBox} role="status">
                      {showNoSavedMessage ? (
                        <p className={typography.bodyMuted}>
                          You haven&apos;t saved any lots yet. Browse the catalog to add some.
                        </p>
                      ) : showBrowseEmptyMessage ? (
                        <p className={typography.bodyMuted}>
                          No lots available at the moment. Check back later.
                        </p>
                      ) : showFilterEmptyMessage ? (
                        <>
                          <p className={cn(typography.body, "font-medium")}>
                            No lots meet your filter criteria
                          </p>
                          <p className={cn(typography.bodySm, "mt-1")}>
                            Try adjusting your search or filters to see more results.
                          </p>
                        </>
                      ) : null}
                    </div>
                  ) : isSavedCatalog && paginatedSavedEntries ? (
                    <ul className="space-y-4" role="list">
                      {paginatedSavedEntries.map((row) => {
                        const lot = row.lot;
                        if (!lot) {
                          return (
                            <li key={row.lotId}>
                              <LotUnavailableCard
                                lotId={row.lotId}
                                onUnsave={() => void toggleSaved(row.lotId)}
                              />
                            </li>
                          );
                        }
                        return (
                          <li key={row.lotId}>
                            <LotCard
                              lot={{
                                ...lot,
                                currentPrice:
                                  localBidOverrides[lot.id] ?? lot.currentPrice,
                              }}
                              onBid={handleBid}
                              canBid={role !== "admin"}
                              isCurrentUserHighestBidder={isCurrentUserHighestBidder(
                                lot.id
                              )}
                              showSaveStar
                              saved={isSaved(lot.id)}
                              onSaveToggle={() => handleLotSaveToggle(lot.id)}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <ul className="space-y-4" role="list">
                      {effectiveLots.map((lot) => (
                        <li key={lot.id}>
                          <LotCard
                            lot={lot}
                            onBid={handleBid}
                            canBid={role !== "admin"}
                            isCurrentUserHighestBidder={isCurrentUserHighestBidder(
                              lot.id
                            )}
                            showSaveStar
                            saved={isSaved(lot.id)}
                            onSaveToggle={() => handleLotSaveToggle(lot.id)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </PageContainer>
        </div>
      )}

      <BidModal
        open={bidModalLot != null}
        lot={bidModalLot}
        onClose={() => setBidModalLot(null)}
        onSuccess={handleBidSuccess}
      />
    </div>
  );
}
