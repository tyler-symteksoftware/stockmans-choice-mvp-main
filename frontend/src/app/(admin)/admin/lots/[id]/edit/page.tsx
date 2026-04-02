"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useCallback, useEffect } from "react";
import { getLotById, updateLot, deleteLot } from "@/lib/api/lots";
import type { Lot, Badge, PostCloseStatus } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import { getAllBadges } from "@/lib/api/badges";
import { useLotForm } from "@/hooks/useLotForm";
import { LotForm } from "@/components/lots/LotForm";
import type { LotFormFieldsValues } from "@/components/lots/LotFormFields";
import { LotMediaUploader } from "@/components/lots/LotMediaUploader";
import { CloseLotModal } from "@/components/lots/CloseLotModal";
import { PostCloseStatusSection } from "@/components/lots/PostCloseStatusSection";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LotNotesSection } from "@/components/lots/LotNotesSection";
import { ROUTES } from "@/lib/constants/routes";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { typography } from "@/styles/tokens";

export default function AdminEditLotPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";
  const numericId = id ? Number(id) : NaN;

  const [lot, setLot] = useState<Lot | null>(null);
  const [loading, setLoading] = useState(true);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [saveChangesConfirmOpen, setSaveChangesConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [allBadges, setAllBadges] = useState<Badge[]>([]);

  const {
    lotData,
    setFormField,
    addressLookup,
    selectedBadgeIds,
    toggleBadge,
    submitEdit,
    hasChanges,
    isSubmitting,
    error: lotFormError,
    allVaccines,
    toggledVaccineIds,
    toggleVaccine,
    territories,
    sellers,
  } = useLotForm({
    mode: "edit",
    lotId: Number.isNaN(numericId) ? 0 : numericId,
    initialLot: lot,
  });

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

  useEffect(() => {
    getAllBadges().then(setAllBadges).catch(() => setAllBadges([]));
  }, []);

  const isDraft = lot?.status === LOT_LIFECYCLE_STATUS.DRAFT;
  const isActive = lot?.status === LOT_LIFECYCLE_STATUS.ACTIVE;
  const isClosed = lot?.status === LOT_LIFECYCLE_STATUS.CLOSED;
  const isWithdrawn = lot?.status === LOT_LIFECYCLE_STATUS.WITHDRAWN;
  const isPendingClose = lot?.status === LOT_LIFECYCLE_STATUS.PENDING_CLOSE;

  const handleDeleteClick = useCallback(() => {
    setDeleteConfirmOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (Number.isNaN(numericId)) return;
    setError(null);
    setIsActionLoading(true);
    try {
      await deleteLot(numericId);
      setDeleteConfirmOpen(false);
      router.push(ROUTES.adminLots);
    } catch {
      setError("Failed to delete lot. Please try again.");
      setDeleteConfirmOpen(false);
    } finally {
      setIsActionLoading(false);
    }
  }, [numericId, router]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirmOpen(false);
  }, []);

  const handlePublishDraft = useCallback(() => {
    setPublishConfirmOpen(true);
  }, []);

  const handlePublishConfirm = useCallback(async () => {
    if (Number.isNaN(numericId) || !lot) return;
    setError(null);
    setIsActionLoading(true);
    setPublishConfirmOpen(false);
    try {
      const updated = await updateLot(numericId, {
        status: LOT_LIFECYCLE_STATUS.ACTIVE,
      });
      setLot(updated);
    } catch {
      setError("Failed to publish lot. Please try again.");
    } finally {
      setIsActionLoading(false);
    }
  }, [numericId, lot]);

  const handleSaveSubmit = useCallback(async () => {
    if (Number.isNaN(numericId) || !lot) return;
    setError(null);
    if (isActive || isDraft || isClosed) {
      setSaveChangesConfirmOpen(true);
      return;
    }
    try {
      await submitEdit();
      router.push(ROUTES.adminLots);
    } catch {
      // Hook sets error state
    }
  }, [numericId, lot, isActive, isDraft, isClosed, submitEdit, router]);

  const handleSaveChangesConfirm = useCallback(async () => {
    setSaveChangesConfirmOpen(false);
    setError(null);
    try {
      await submitEdit();
      router.push(ROUTES.adminLots);
    } catch {
      // Hook sets error state
    }
  }, [submitEdit, router]);

  const handleSaveChangesCancel = useCallback(() => {
    setSaveChangesConfirmOpen(false);
  }, []);

  const handleCloseConfirm = useCallback(
    async (
      finalSalePrice: number | null,
      winningBidderNumber: number | null,
      postCloseStatus: PostCloseStatus
    ) => {
      if (!lot || Number.isNaN(numericId)) return;
      setError(null);
      try {
        await updateLot(numericId, {
          status: LOT_LIFECYCLE_STATUS.CLOSED,
          finalPrice: finalSalePrice ?? undefined,
          winningBidderId: winningBidderNumber ?? undefined,
          postCloseStatus,
        });
        const updated = await getLotById(numericId);
        if (updated) setLot(updated);
        setCloseModalOpen(false);
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 409) {
          setError(
            "Could not close lot. The winning bidder number may not exist. Please check the number matches an existing bidder and try again."
          );
        } else {
          setError("Failed to close lot. Please try again.");
        }
      }
    },
    [lot, numericId]
  );

  const handleWithdraw = useCallback(async () => {
    if (Number.isNaN(numericId)) return;
    setError(null);
    try {
      await updateLot(numericId, {
        status: LOT_LIFECYCLE_STATUS.WITHDRAWN,
      });
      const updated = await getLotById(numericId);
      if (updated) setLot(updated);
      setCloseModalOpen(false);
    } catch {
      setError("Failed to withdraw lot. Please try again.");
    }
  }, [numericId]);

  const handleMediaChange = useCallback(() => {
    if (Number.isNaN(numericId)) return;
    getLotById(numericId).then((updated) => {
      if (updated) setLot(updated);
    });
  }, [numericId]);

  const handlePostCloseStatusChange = useCallback(
    (value: PostCloseStatus | null) => {
      setFormField("postCloseStatus", value);
    },
    [setFormField]
  );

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

  const newPostCloseStatuses: PostCloseStatus[] = [
    "pending_payment",
    "paid",
    "ready_for_pickup",
    "completed",
  ];
  const postCloseValue: PostCloseStatus | null =
    lotData?.postCloseStatus &&
    typeof lotData.postCloseStatus === "string" &&
    newPostCloseStatuses.includes(lotData.postCloseStatus as PostCloseStatus)
      ? (lotData.postCloseStatus as PostCloseStatus)
      : null;

  const saveChangesConfirmTitle = isDraft
    ? "Save changes to draft?"
    : isClosed
      ? "Save changes to closed lot?"
      : "Update active lot?";
  const saveChangesConfirmMessage = isDraft
    ? "Your updates will be saved to this draft. Continue?"
    : isClosed
      ? "Your updates will be saved to this closed lot. Continue?"
      : "You are about to update an active lot. Changes may affect bidders currently viewing this lot. Are you sure you want to continue?";

  const busy = isSubmitting || isActionLoading;
  const requireChangesToSave = isActive || isDraft || isClosed;
  const disableSaveButton = busy || (requireChangesToSave && !hasChanges);

  const editLotActionBar = (
    <div className="flex flex-wrap justify-end gap-2">
      {!isWithdrawn && !isPendingClose && (
        <Button
          type="submit"
          form="lot-edit-form"
          disabled={disableSaveButton}
          isLoading={isSubmitting}
        >
          {isSubmitting ? "Saving changes…" : "Save Changes"}
        </Button>
      )}
      {isDraft && (
        <Button
          type="button"
          variant="success"
          onClick={handlePublishDraft}
          disabled={busy}
        >
          {isActionLoading ? "Publishing…" : "Publish Lot"}
        </Button>
      )}
      {(isActive || isPendingClose) && (
        <Button
          type="button"
          variant="primary"
          onClick={() => setCloseModalOpen(true)}
        >
          Close
        </Button>
      )}
      <Button
        type="button"
        variant="danger"
        onClick={handleDeleteClick}
        disabled={busy}
      >
        Delete
      </Button>
    </div>
  );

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

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className={typography.pageTitle}>
            {isPendingClose ? "View Lot" : "Edit Lot"}
          </h1>
          <h2 className={typography.pageSubtitle}>
            {lot ? formatLotDisplayTitle(lot.id) : ""} — {lot?.status}
          </h2>
        </div>
        {editLotActionBar}
      </div>

      {(error || lotFormError) && (
        <p className="text-sm text-red-600" role="alert">
          {error || lotFormError}
        </p>
      )}

      {isClosed && lot && (
        <PostCloseStatusSection
          value={postCloseValue}
          onChange={handlePostCloseStatusChange}
        />
      )}

      <LotForm
        key={`${lot?.id}-${lot?.status}`}
        formId="lot-edit-form"
        mode="edit"
        initialData={lot ?? undefined}
        value={lotData}
        onChange={setFormField as (field: keyof LotFormFieldsValues, value: LotFormFieldsValues[keyof LotFormFieldsValues]) => void}
        addressLookup={addressLookup}
        sellers={sellers}
        territories={territories}
        allBadges={allBadges}
        selectedBadgeIds={selectedBadgeIds}
        onBadgeToggle={toggleBadge}
        showPostCloseInForm={!isClosed && !isWithdrawn && !isPendingClose}
        allVaccines={allVaccines}
        toggledVaccineIds={toggledVaccineIds}
        onToggleVaccine={toggleVaccine}
        hideFooter
        onSubmittingChange={() => {}}
        onSubmit={handleSaveSubmit}
      />

      {/* Media section — independent of form state */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Media</CardTitle>
        </CardHeader>
        <CardContent>
          <LotMediaUploader
            lotId={lot.id}
            mediaLinks={lot.mediaLinks ?? []}
            lotStatus={lot.status}
            onMediaChange={handleMediaChange}
          />
        </CardContent>
      </Card>

      {/* Notes section — append-only admin notes */}
      <LotNotesSection lotId={lot.id} />

      <div className="border-t border-[var(--border)] pt-4">{editLotActionBar}</div>

      <CloseLotModal
        open={closeModalOpen}
        lot={lot}
        onClose={() => setCloseModalOpen(false)}
        onConfirm={handleCloseConfirm}
        onWithdraw={handleWithdraw}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Delete this lot?"
        message={
          lot
            ? `This cannot be undone. ${formatLotDisplayTitle(lot.id)} and related data (bids, media links, etc.) will be permanently removed.`
            : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        confirmDisabled={isActionLoading}
        cancelDisabled={isActionLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <ConfirmDialog
        open={saveChangesConfirmOpen}
        title={saveChangesConfirmTitle}
        message={saveChangesConfirmMessage}
        confirmLabel="Confirm Save"
        cancelLabel="Cancel"
        onConfirm={handleSaveChangesConfirm}
        onCancel={handleSaveChangesCancel}
      />

      <ConfirmDialog
        open={publishConfirmOpen}
        title="Publish lot?"
        message={
          lot
            ? `This will make ${formatLotDisplayTitle(lot.id)} visible to bidders. Continue?`
            : ""
        }
        confirmLabel="Publish"
        cancelLabel="Cancel"
        onConfirm={handlePublishConfirm}
        onCancel={() => setPublishConfirmOpen(false)}
      />
    </div>
  );
}
