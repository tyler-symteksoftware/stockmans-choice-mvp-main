"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Lot, PostCloseStatus } from "@/lib/types";
import { POST_CLOSE_STATUS_LABELS } from "@/lib/types";
import { formatCurrency, toBidderNumberString } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { CurrencyInput, BidderNumberInput, ConfirmDialog } from "@/components/ui";
import {
  modalOverlay,
  modalBackdrop,
  modalPanel,
  modalTitle,
  modalButtonSecondary,
  modalButtonDanger,
  formLabel,
  inputBase,
} from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";

const POST_CLOSE_OPTIONS: PostCloseStatus[] = [
  "pending_payment",
  "paid",
  "ready_for_pickup",
  "completed",
];

export interface CloseLotModalProps {
  open: boolean;
  lot: Lot | null;
  onClose: () => void;
  onConfirm: (
    finalSalePrice: number | null,
    winningBidderNumber: number | null,
    postCloseStatus: PostCloseStatus
  ) => void;
  /** Called when user confirms lot withdrawal. Sets lot status to withdrawn. */
  onWithdraw?: () => void | Promise<void>;
}

export function CloseLotModal({
  open,
  lot,
  onClose,
  onConfirm,
  onWithdraw,
}: CloseLotModalProps) {
  const currentBid = lot?.currentPrice ?? 0;
  const [finalSalePrice, setFinalSalePrice] = useState<number | null>(currentBid || null);
  const [winningBidderNumber, setWinningBidderNumber] = useState<number | null>(null);
  const [postCloseStatus, setPostCloseStatus] = useState<PostCloseStatus>("pending_payment");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [withdrawConfirmOpen, setWithdrawConfirmOpen] = useState(false);

  useEffect(() => {
    if (open && lot) {
      setFinalSalePrice(lot.currentPrice ?? null);
      setWinningBidderNumber(null);
      setPostCloseStatus("pending_payment");
      setError(null);
      setConfirmOpen(false);
      setWithdrawConfirmOpen(false);
    }
  }, [open, lot]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") onClose();
    },
    [open, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const validate = useCallback((): boolean => {
    if (finalSalePrice === null || finalSalePrice < 0) {
      setError("Final agreed price is required and must be 0 or greater.");
      return false;
    }
    if (winningBidderNumber === null || winningBidderNumber <= 0) {
      setError("Winning bidder number is required and must be a positive number (must match an existing bidder).");
      return false;
    }
    setError(null);
    return true;
  }, [finalSalePrice, winningBidderNumber]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setConfirmOpen(true);
  };

  const handleConfirmConfirm = useCallback(() => {
    onConfirm(finalSalePrice, winningBidderNumber, postCloseStatus);
    setConfirmOpen(false);
    onClose();
  }, [finalSalePrice, winningBidderNumber, postCloseStatus, onConfirm, onClose]);

  const handleWithdrawConfirm = useCallback(async () => {
    await onWithdraw?.();
    setWithdrawConfirmOpen(false);
    onClose();
  }, [onWithdraw, onClose]);

  const handleConfirmCancel = useCallback(() => {
    setConfirmOpen(false);
  }, []);

  if (!open) return null;

  const confirmMessage = (
    <>
      Close this lot with final price{" "}
      <strong>{finalSalePrice != null ? formatCurrency(finalSalePrice) : "—"}</strong>, winning
      bidder <strong>{winningBidderNumber != null ? toBidderNumberString(winningBidderNumber) : "—"}</strong>, and status{" "}
      <strong>{POST_CLOSE_STATUS_LABELS[postCloseStatus]}</strong>?
    </>
  );

  const content = (
    <>
      <div
        className={modalOverlay}
        role="dialog"
        aria-modal="true"
        aria-labelledby="close-lot-modal-title"
      >
        <div
          className={modalBackdrop}
          aria-hidden
          onClick={onClose}
        />
        <div
          className={cn(modalPanel, "shadow-lg relative")}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-none text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
          <form onSubmit={handleSubmit} className="p-6">
            <h2 id="close-lot-modal-title" className={modalTitle}>
              Close
            </h2>

            {lot && (
              <div className={cn(typography.bodySm, "mt-2 space-y-1")}>
                <p>Current highest bid: {formatCurrency(lot.currentPrice ?? 0)}</p>
                {lot.buyNowPrice != null && (
                  <p>Asking Price: {formatCurrency(lot.buyNowPrice)}</p>
                )}
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="close-lot-post-close-status" className={formLabel}>
                  Initial post-close status
                </label>
                <select
                  id="close-lot-post-close-status"
                  value={postCloseStatus}
                  onChange={(e) =>
                    setPostCloseStatus(e.target.value as PostCloseStatus)
                  }
                  className={inputBase}
                >
                  {POST_CLOSE_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {POST_CLOSE_STATUS_LABELS[value]}
                    </option>
                  ))}
                </select>
              </div>

              <CurrencyInput
                id="close-lot-final-price"
                label="Final agreed upon price"
                value={finalSalePrice}
                onChange={setFinalSalePrice}
                required
                aria-label="Final agreed upon price"
              />
              <BidderNumberInput
                id="close-lot-winning-bidder"
                label="Winning bidder number"
                value={winningBidderNumber}
                onChange={setWinningBidderNumber}
                required
                aria-label="Winning bidder number"
              />

              {error && (
                <p className={typography.error} role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-between gap-3">
              <div>
                {onWithdraw && (
                  <button
                    type="button"
                    onClick={() => setWithdrawConfirmOpen(true)}
                    className={modalButtonSecondary}
                  >
                    Withdraw
                  </button>
                )}
              </div>
              <button type="submit" className={modalButtonDanger}>
                Close
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Close this lot?"
        message={confirmMessage}
        confirmLabel="Close Lot"
        cancelLabel="Back"
        variant="danger"
        onConfirm={handleConfirmConfirm}
        onCancel={handleConfirmCancel}
      />

      <ConfirmDialog
        open={withdrawConfirmOpen}
        title="Withdraw this lot?"
        message="The lot will be removed from the auction and marked as withdrawn. This action cannot be undone. Continue?"
        confirmLabel="Withdraw"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleWithdrawConfirm}
        onCancel={() => setWithdrawConfirmOpen(false)}
      />
    </>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
