"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { LotTableByStatus } from "@/components/admin/LotTableByStatus";
import { CloseLotModal } from "@/components/lots/CloseLotModal";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Section } from "@/components/layout";
import { getAllLots, updateLot, deleteLot } from "@/lib/api/lots";
import type { Lot, LotLifecycleStatus } from "@/lib/types";
import type { PostCloseStatus } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/format";
import { typography } from "@/styles/tokens";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";

const LIFECYCLE_ORDER: LotLifecycleStatus[] = [
  LOT_LIFECYCLE_STATUS.PENDING_CLOSE,
  LOT_LIFECYCLE_STATUS.ACTIVE,
  LOT_LIFECYCLE_STATUS.DRAFT,
  LOT_LIFECYCLE_STATUS.CLOSED,
  LOT_LIFECYCLE_STATUS.WITHDRAWN,
];

function groupLotsByStatus(lots: Lot[]): Map<string, Lot[]> {
  const map = new Map<string, Lot[]>();
  for (const status of LIFECYCLE_ORDER) {
    map.set(status, lots.filter((l) => l.status === status));
  }
  return map;
}

export default function AdminLotsPage() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [closeModalLot, setCloseModalLot] = useState<Lot | null>(null);
  const [closingLotId, setClosingLotId] = useState<number | null>(null);
  const [deleteConfirmLot, setDeleteConfirmLot] = useState<Lot | null>(null);
  const [publishConfirmLot, setPublishConfirmLot] = useState<Lot | null>(null);

  const loadLots = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllLots()
      .then(setLots)
      .catch(() => setError("Failed to load lots"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadLots();
  }, [loadLots]);

  const grouped = groupLotsByStatus(lots);

  const handleCloseLotClick = useCallback((lotId: string) => {
    const lot = lots.find(
      (l) => String(l.id) === lotId || l.id === Number(lotId)
    ) ?? null;
    setCloseModalLot(lot);
    setError(null);
  }, [lots]);

  const handleCloseConfirm = useCallback(
    async (
      finalSalePrice: number | null,
      winningBidderNumber: number | null,
      postCloseStatus: PostCloseStatus
    ) => {
      if (!closeModalLot) return;
      setClosingLotId(closeModalLot.id);
      setError(null);
      try {
        await updateLot(closeModalLot.id, {
          status: LOT_LIFECYCLE_STATUS.CLOSED,
          finalPrice: finalSalePrice ?? undefined,
          winningBidderId: winningBidderNumber ?? undefined,
          postCloseStatus,
        });
        setCloseModalLot(null);
        loadLots();
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 409) {
          setError(
            "Could not close lot. The winning bidder number may not exist. Please check the number matches an existing bidder and try again."
          );
        } else {
          setError("Failed to close lot. Please try again.");
        }
      } finally {
        setClosingLotId(null);
      }
    },
    [closeModalLot, loadLots]
  );

  const handleWithdraw = useCallback(async () => {
    if (!closeModalLot) return;
    setError(null);
    try {
      await updateLot(closeModalLot.id, {
        status: LOT_LIFECYCLE_STATUS.WITHDRAWN,
      });
      setCloseModalLot(null);
      loadLots();
    } catch {
      setError("Failed to withdraw lot. Please try again.");
    }
  }, [closeModalLot, loadLots]);

  const handlePublishLotClick = useCallback((lotId: string) => {
    const lot = lots.find(
      (l) => String(l.id) === lotId || l.id === Number(lotId)
    ) ?? null;
    setPublishConfirmLot(lot);
  }, [lots]);

  const handlePublishConfirm = useCallback(async () => {
    if (!publishConfirmLot) return;
    try {
      await updateLot(publishConfirmLot.id, {
        status: LOT_LIFECYCLE_STATUS.ACTIVE,
      });
      setPublishConfirmLot(null);
      loadLots();
    } catch {
      setError("Failed to publish lot. Please try again.");
    }
  }, [publishConfirmLot, loadLots]);

  const handlePublishCancel = useCallback(() => {
    setPublishConfirmLot(null);
  }, []);

  const handleDeleteLotClick = useCallback((lotId: string) => {
    const lot = lots.find(
      (l) => String(l.id) === lotId || l.id === Number(lotId)
    ) ?? null;
    setDeleteConfirmLot(lot);
  }, [lots]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirmLot) return;
    try {
      await deleteLot(deleteConfirmLot.id);
      loadLots();
    } catch {
      setError("Failed to delete lot. Please try again.");
    } finally {
      setDeleteConfirmLot(null);
    }
  }, [deleteConfirmLot, loadLots]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirmLot(null);
  }, []);

  if (loading) {
    return (
      <Section>
        <div>
          <h1 className={typography.pageTitle}>Lot Management</h1>
          <h2 className={typography.pageSubtitle}>
            View and manage lots by status.
          </h2>
        </div>
        <div className="flex min-h-[20vh] items-center justify-center">
          <span className="text-[var(--ink-muted)]">Loading lots…</span>
        </div>
      </Section>
    );
  }

  if (error) {
    return (
      <Section>
        <div>
          <h1 className={typography.pageTitle}>Lot Management</h1>
          <h2 className={typography.pageSubtitle}>
            View and manage lots by status.
          </h2>
        </div>
        <div className="flex min-h-[20vh] items-center justify-center">
          <span className="text-[var(--ink-muted)]">{error}</span>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={typography.pageTitle}>
            Lot Management
          </h1>
          <h2 className={typography.pageSubtitle}>
            View and manage lots by status.
          </h2>
        </div>
        <Link href="/admin/lots/new" className="inline-block">
          <Button>Create New Lot</Button>
        </Link>
      </div>

      <LotTableByStatus
        groupedLots={grouped}
        lifecycleOrder={LIFECYCLE_ORDER}
        formatCurrency={formatCurrency}
        onCloseLot={handleCloseLotClick}
        onPublishLot={handlePublishLotClick}
        onDeleteLot={handleDeleteLotClick}
      />

      <ConfirmDialog
        open={!!deleteConfirmLot}
        title="Delete this lot?"
        message={
          deleteConfirmLot
            ? `This cannot be undone. ${formatLotDisplayTitle(deleteConfirmLot.id)} and related data (bids, media links, etc.) will be permanently removed.`
            : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <ConfirmDialog
        open={!!publishConfirmLot}
        title="Publish lot?"
        message={
          publishConfirmLot
            ? `This will make ${formatLotDisplayTitle(publishConfirmLot.id)} visible to bidders. Continue?`
            : ""
        }
        confirmLabel="Publish"
        cancelLabel="Cancel"
        onConfirm={handlePublishConfirm}
        onCancel={handlePublishCancel}
      />

      <CloseLotModal
        open={!!closeModalLot}
        lot={closeModalLot}
        onClose={() => setCloseModalLot(null)}
        onConfirm={handleCloseConfirm}
        onWithdraw={handleWithdraw}
      />
    </Section>
  );
}
