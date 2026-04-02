"use client";

import { useCallback, useEffect, useState } from "react";
import { BiddersTable } from "@/components/admin/BiddersTable";
import { EditBidderContactDialog } from "@/components/admin/EditBidderContactDialog";
import { CreateBidderForm } from "@/components/admin/CreateBidderForm";
import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Section } from "@/components/layout";
import type { BidderCreateInput } from "@/lib/types";
import { getBidderProfiles, createBidder } from "@/lib/api/profiles";
import { deleteBidderAuthUser } from "@/lib/api/deleteBidderServer";
import type { Profile } from "@/lib/api/profiles";
import { typography } from "@/styles/tokens";
import { formatUsPhoneDisplay, normalizeUsPhoneDigits } from "@/lib/utils/format";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

/** At least 10 digits (US-style flexible formatting). */
function phoneHasEnoughDigits(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10;
}

export default function AdminBiddersPage() {
  const [bidders, setBidders] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    bidder: Profile | null;
  }>({ open: false, bidder: null });
  const [editContactBidder, setEditContactBidder] = useState<Profile | null>(
    null
  );
  const [removeInProgress, setRemoveInProgress] = useState(false);

  const loadBidders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const profiles = await getBidderProfiles();
      setBidders(profiles);
    } catch {
      setError("Failed to load bidder accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBidders();
  }, [loadBidders]);

  const handleCreate = useCallback(
    async (input: BidderCreateInput) => {
      setCreateError(null);
      setSuccessMessage(null);

      const trimmedEmail = input.email.trim();
      const trimmedPhone = normalizeUsPhoneDigits(input.phone);
      const trimmedName = input.displayName.trim();
      const bidderNum = input.bidderNumber.trim().replace(/\D/g, "");

      if (!isValidEmail(trimmedEmail)) {
        setCreateError("Please enter a valid email address.");
        throw new Error("Invalid email");
      }
      if (!trimmedPhone) {
        setCreateError("Please enter a phone number.");
        throw new Error("Missing phone");
      }
      if (!phoneHasEnoughDigits(trimmedPhone)) {
        setCreateError("Please enter a valid phone number (at least 10 digits).");
        throw new Error("Invalid phone");
      }
      if (!trimmedName) {
        setCreateError("Please enter the bidder's full name.");
        throw new Error("Missing name");
      }
      if (!bidderNum || parseInt(bidderNum, 10) < 0) {
        setCreateError("Please enter a valid bidder number.");
        throw new Error("Invalid bidder number");
      }

      const result = await createBidder({
        email: trimmedEmail,
        phone: trimmedPhone,
        displayName: trimmedName,
        bidderNumber: input.bidderNumber,
      });

      if (result.success) {
        setSuccessMessage("Bidder created successfully.");
        setCreateError(null);
        await loadBidders();
      } else {
        setCreateError(result.error);
        setSuccessMessage(null);
        throw new Error(result.error);
      }
    },
    [loadBidders]
  );

  const handleRemoveClick = useCallback((id: string) => {
    const bidder = bidders.find((b) => b.id === id) ?? null;
    setDeleteConfirm({ open: true, bidder });
  }, [bidders]);

  const handleRemoveConfirm = useCallback(async () => {
    const bidder = deleteConfirm.bidder;
    if (!bidder) return;
    setRemoveInProgress(true);
    setCreateError(null);
    setSuccessMessage(null);
    try {
      const result = await deleteBidderAuthUser(bidder.id);
      if (!result.success) {
        setCreateError(result.error);
        return;
      }
      setDeleteConfirm({ open: false, bidder: null });
      setSuccessMessage("Bidder account removed.");
      await loadBidders();
    } finally {
      setRemoveInProgress(false);
    }
  }, [deleteConfirm.bidder, loadBidders]);

  const handleRemoveCancel = useCallback(() => {
    setDeleteConfirm({ open: false, bidder: null });
  }, []);

  const handleEditContactSaved = useCallback(async () => {
    setSuccessMessage("Contact information updated.");
    setCreateError(null);
    await loadBidders();
  }, [loadBidders]);

  if (loading) {
    return (
      <Section>
        <div>
          <h1 className={typography.pageTitle}>Manage Bidder Accounts</h1>
          <h2 className={typography.pageSubtitle}>
            View, create, and remove bidder accounts. Enter email, phone, name,
            and bidder number when creating; password is auto-generated.
          </h2>
        </div>
        <div className="flex min-h-[20vh] items-center justify-center">
          <span className="text-[var(--ink-muted)]">Loading bidder accounts…</span>
        </div>
      </Section>
    );
  }

  if (error) {
    return (
      <Section>
        <div>
          <h1 className={typography.pageTitle}>Manage Bidder Accounts</h1>
          <h2 className={typography.pageSubtitle}>
            View, create, and remove bidder accounts. Enter email, phone, name,
            and bidder number when creating; password is auto-generated.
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
      <div>
        <h1 className={typography.pageTitle}>Manage Bidder Accounts</h1>
        <h2 className={typography.pageSubtitle}>
          View, create, and remove bidder accounts. Enter email, phone, name,
          and bidder number when creating; password is auto-generated.
        </h2>
      </div>

      {(successMessage || createError) && (
        <div
          className={
            successMessage
              ? "rounded-none border border-green-200 bg-green-50 p-4 text-sm text-green-800"
              : "rounded-none border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          }
          role="alert"
        >
          {successMessage ?? createError}
        </div>
      )}

      <div className="flex flex-col gap-8">
        {!createFormOpen && (
          <div>
            <Button type="button" onClick={() => setCreateFormOpen(true)}>
              Create New Bidder Account
            </Button>
          </div>
        )}
        {createFormOpen && (
          <CreateBidderForm
            onSubmit={handleCreate}
            onClose={() => setCreateFormOpen(false)}
          />
        )}
        <BiddersTable
          bidders={bidders}
          onRemove={handleRemoveClick}
          onEditContact={(b) => setEditContactBidder(b)}
        />
      </div>

      <EditBidderContactDialog
        open={editContactBidder != null}
        bidder={editContactBidder}
        onClose={() => setEditContactBidder(null)}
        onSaved={handleEditContactSaved}
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        title="Remove bidder account?"
        message={
          deleteConfirm.bidder ? (
            <>
              Remove the account for <strong>{deleteConfirm.bidder.displayName}</strong>{" "}
              ({deleteConfirm.bidder.email}
              {deleteConfirm.bidder.phone
                ? `, ${formatUsPhoneDisplay(deleteConfirm.bidder.phone)}`
                : ""}
              , Bidder #{deleteConfirm.bidder.bidderNumber})? This cannot be undone.
            </>
          ) : (
            ""
          )
        }
        confirmLabel={removeInProgress ? "Removing…" : "Remove"}
        cancelLabel="Cancel"
        variant="danger"
        confirmDisabled={removeInProgress}
        cancelDisabled={removeInProgress}
        onConfirm={() => {
          void handleRemoveConfirm();
        }}
        onCancel={handleRemoveCancel}
      />
    </Section>
  );
}
