"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Lot } from "@/lib/types";
import { placeBid } from "@/lib/api/bids";
import { setLotPendingCloseTemporary } from "@/lib/api/lots";
import { formatCurrency } from "@/lib/utils/format";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { typography } from "@/styles/tokens";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";

const SUCCESS_AUTO_CLOSE_MS = 2000;

export interface BidModalProps {
  open: boolean;
  lot: Lot | null;
  onClose: () => void;
  /** Called after successful bid with the new bid amount (so parent can update local state). */
  onSuccess?: (newCurrentBid: number) => void;
}

export function BidModal({
  open,
  lot,
  onClose,
  onSuccess,
}: BidModalProps) {
  const { user } = useAuth();
  const [bidAmount, setBidAmount] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const currentBid = lot?.currentPrice ?? 0;
  const minBid = currentBid + 1;

  const resetForm = useCallback(() => {
    setBidAmount(null);
    setError(null);
    setSuccess(false);
    setIsSubmitting(false);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  const validate = useCallback((): string | null => {
    if (bidAmount === null) return "Bid amount is required.";
    if (bidAmount <= currentBid)
      return `Bid must be greater than ${formatCurrency(currentBid)}.`;
    return null;
  }, [bidAmount, currentBid]);

  const submitBid = useCallback(
    async () => {
      if (bidAmount === null || !lot) return;
      const bidderNumber = user?.bidderNumber;
      if (bidderNumber == null) {
        setError("You must be logged in as a bidder to place a bid.");
        return;
      }
      setError(null);
      setIsSubmitting(true);
      try {
        await placeBid(lot.id, bidderNumber, bidAmount);
        if (
          lot.buyNowPrice != null &&
          bidAmount >= lot.buyNowPrice
        ) {
          await setLotPendingCloseTemporary(lot.id, bidAmount);
        }
        setSuccess(true);
        onSuccess?.(bidAmount);
        setTimeout(handleClose, SUCCESS_AUTO_CLOSE_MS);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to place bid. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [bidAmount, lot, user?.bidderNumber, onSuccess, handleClose]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const err = validate();
      if (err) {
        setError(err);
        return;
      }
      await submitBid();
    },
    [validate, submitBid]
  );

  const showSuccess = success && open;

  const footer =
    !showSuccess && lot ? (
      <>
        <Button type="button" variant="secondary" onClick={handleClose}>
          Close
        </Button>
        <Button
          type="submit"
          form="bid-form"
          disabled={isSubmitting}
          isLoading={isSubmitting}
        >
          Place Bid
        </Button>
      </>
    ) : null;

  if (!lot) return null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={formatLotDisplayTitle(lot.id)}
      description="Place a Bid"
      footer={footer}
    >
      {showSuccess ? (
        <p className={typography.bodyMuted}>
          Your bid of {bidAmount != null ? formatCurrency(bidAmount) : ""} has been placed successfully.
        </p>
      ) : (
        <form id="bid-form" onSubmit={handleSubmit} className="space-y-4">
          <p className={typography.body}>
            Current Bid: <strong>{formatCurrency(currentBid)}</strong>
          </p>
          {lot.buyNowPrice != null && (
            <p className={typography.bodyMuted}>
              Asking Price: <strong>{formatCurrency(lot.buyNowPrice)}</strong>
            </p>
          )}
          <CurrencyInput
            label="Bid Amount"
            value={bidAmount}
            onChange={setBidAmount}
            placeholder={formatCurrency(minBid)}
            required
            disabled={isSubmitting}
          />
          {error && (
            <p className={typography.error} role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </Modal>
  );
}
