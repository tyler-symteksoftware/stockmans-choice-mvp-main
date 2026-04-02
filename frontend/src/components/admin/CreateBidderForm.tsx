"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Button, Input, BidderNumberInput, PhoneInput } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { BidderCreateInput } from "@/lib/types";
import { formatUsPhoneDisplay, toBidderNumberString } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export interface CreateBidderFormProps {
  /** Can return a Promise; form shows loading until it resolves. */
  onSubmit?: (input: BidderCreateInput) => void | Promise<void>;
  /** Called after Cancel or after a successful create (closes the collapsible panel). */
  onClose?: () => void;
  className?: string;
}

const initialEmail = "";
const initialPhone = "";
const initialName = "";
const initialBidderNumber: number | null = null;

export function CreateBidderForm({
  onSubmit,
  onClose,
  className,
}: CreateBidderFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [name, setName] = useState(initialName);
  const [bidderNumber, setBidderNumber] = useState<number | null>(
    initialBidderNumber
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingInput, setPendingInput] = useState<BidderCreateInput | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    if (!trimmedEmail || !phone || !trimmedName || bidderNumber === null)
      return;
    setPendingInput({
      email: trimmedEmail,
      phone,
      displayName: trimmedName,
      bidderNumber: toBidderNumberString(bidderNumber),
    });
    setConfirmOpen(true);
  }

  function resetAndClose() {
    setEmail(initialEmail);
    setPhone(initialPhone);
    setName(initialName);
    setBidderNumber(initialBidderNumber);
    setPendingInput(null);
    setConfirmOpen(false);
    onClose?.();
  }

  async function handleConfirm() {
    if (!pendingInput) {
      setConfirmOpen(false);
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit?.(pendingInput);
      resetAndClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    setConfirmOpen(false);
    setPendingInput(null);
  }

  function handleDismissForm() {
    resetAndClose();
  }

  return (
    <>
      <Card className={cn(className)}>
        <CardHeader>
          <CardTitle>Create Bidder Account</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-[var(--ink-muted)]">
            Enter the bidder&apos;s email, phone, name, and bidder number. A
            password will be auto-generated.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bidder@example.com"
                autoComplete="email"
              />
              <PhoneInput
                label="Phone"
                required
                value={phone}
                onChange={setPhone}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                autoComplete="name"
              />
              <BidderNumberInput
                label="Bidder number"
                value={bidderNumber}
                onChange={setBidderNumber}
                placeholder="B1001"
                required
              />
            </div>
            <div className="flex flex-row items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDismissForm}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Create bidder
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Create bidder account?"
        message={
          pendingInput ? (
            <>
              Create a new bidder account for{" "}
              <strong>{pendingInput.displayName}</strong> (
              {pendingInput.email},{" "}
              {formatUsPhoneDisplay(pendingInput.phone)}, Bidder #
              {pendingInput.bidderNumber})? A password will be auto-generated.
            </>
          ) : (
            ""
          )
        }
        confirmLabel={isSubmitting ? "Creating…" : "Create"}
        cancelLabel="Cancel"
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        confirmDisabled={isSubmitting}
      />
    </>
  );
}
