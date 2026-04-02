"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLotForm } from "@/hooks/useLotForm";
import { LotForm } from "@/components/lots/LotForm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ROUTES } from "@/lib/constants/routes";
import type { LotFormFieldsValues } from "@/components/lots/LotFormFields";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types";
import type { Badge } from "@/lib/types";
import { getAllBadges } from "@/lib/api/badges";
import { typography } from "@/styles/tokens";

export default function AdminNewLotPage() {
  const router = useRouter();
  const [allBadges, setAllBadges] = useState<Badge[]>([]);
  const [draftSaveConfirmOpen, setDraftSaveConfirmOpen] = useState(false);
  const draftSaveDeferredRef = useRef<{ resolve: () => void } | null>(null);

  useEffect(() => {
    getAllBadges().then(setAllBadges).catch(() => setAllBadges([]));
  }, []);

  const {
    lotData,
    setFormField,
    addressLookup,
    selectedBadgeIds,
    toggleBadge,
    submitCreate,
    isSubmitting,
    error,
    setError,
    allVaccines,
    toggledVaccineIds,
    toggleVaccine,
    territories,
    sellers,
  } = useLotForm({ mode: "create" });

  const createLotActionBar = (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        type="submit"
        form="lot-create-form"
        disabled={isSubmitting}
        isLoading={isSubmitting}
        name="action"
        value="publish"
      >
        {isSubmitting ? "Creating lot…" : "Publish New Lot"}
      </Button>
      <Button
        type="submit"
        form="lot-create-form"
        disabled={isSubmitting}
        name="action"
        value="draft"
        variant="secondary"
      >
        {isSubmitting ? "Creating lot…" : "Save As Draft"}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="bg-white hover:bg-[var(--surface-muted)]"
        onClick={() => router.push(ROUTES.adminLots)}
      >
        Cancel
      </Button>
    </div>
  );

  const runCreate = useCallback(
    async (status: "draft" | "active") => {
      setError(null);
      try {
        const newLotId = await submitCreate(status);
        if (newLotId != null) {
          router.push(`/admin/lots/${newLotId}/edit`);
        }
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        const msg = axiosErr.response?.data?.message;
        if (msg && typeof msg === "string") setError(msg);
        throw err;
      }
    },
    [submitCreate, router]
  );

  const openDraftSaveConfirm = useCallback(() => {
    return new Promise<void>((resolve) => {
      draftSaveDeferredRef.current = { resolve };
      setDraftSaveConfirmOpen(true);
    });
  }, []);

  const finishDraftSaveFlow = useCallback(() => {
    const def = draftSaveDeferredRef.current;
    draftSaveDeferredRef.current = null;
    def?.resolve();
  }, []);

  const handleDraftSaveConfirm = useCallback(async () => {
    setDraftSaveConfirmOpen(false);
    try {
      await runCreate("draft");
    } catch {
      // runCreate sets error state
    } finally {
      finishDraftSaveFlow();
    }
  }, [runCreate, finishDraftSaveFlow]);

  const handleDraftSaveCancel = useCallback(() => {
    setDraftSaveConfirmOpen(false);
    finishDraftSaveFlow();
  }, [finishDraftSaveFlow]);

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
          <h1 className={typography.pageTitle}>Create Lot</h1>
          <h2 className={typography.pageSubtitle}>
            Add a new lot to the auction. All fields with * are required.
          </h2>
        </div>
        {createLotActionBar}
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <LotForm
        formId="lot-create-form"
        mode="create"
        hideFooter
        value={lotData}
        onChange={setFormField as (field: keyof LotFormFieldsValues, value: LotFormFieldsValues[keyof LotFormFieldsValues]) => void}
        addressLookup={addressLookup}
        sellers={sellers}
        territories={territories}
        allBadges={allBadges}
        selectedBadgeIds={selectedBadgeIds}
        onBadgeToggle={toggleBadge}
        allVaccines={allVaccines}
        toggledVaccineIds={toggledVaccineIds}
        onToggleVaccine={toggleVaccine}
        onSubmit={() => runCreate(LOT_LIFECYCLE_STATUS.ACTIVE)}
        onSubmitDraft={openDraftSaveConfirm}
        onSubmittingChange={() => {}}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Media</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--ink-muted)]">
            Video and PDF documents can be added after saving the lot. Save as draft or publish first, then edit the lot to upload media.
          </p>
        </CardContent>
      </Card>

      <div className="border-t border-[var(--border)] pt-4">
        {createLotActionBar}
      </div>

      <ConfirmDialog
        open={draftSaveConfirmOpen}
        title="Save as draft?"
        message="The lot will be saved as a draft. You can publish it later from Manage Lots. Continue?"
        confirmLabel="Save as draft"
        cancelLabel="Cancel"
        onConfirm={handleDraftSaveConfirm}
        onCancel={handleDraftSaveCancel}
      />
    </div>
  );
}
