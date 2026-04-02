"use client";

import { useCallback, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button, Input } from "@/components/ui";
import { adminUpdateBidderEmail } from "@/lib/api/adminUpdateBidderEmailServer";
import { updateProfile, type Profile } from "@/lib/api/profiles";
import { formatUsPhoneDisplay, normalizeUsPhoneDigits } from "@/lib/utils/format";
import { typography } from "@/styles/tokens";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EditBidderContactDialogProps {
  open: boolean;
  bidder: Profile | null;
  onClose: () => void;
  onSaved: () => void;
}

export function EditBidderContactDialog({
  open,
  bidder,
  onClose,
  onSaved,
}: EditBidderContactDialogProps) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && bidder) {
      setEmail((bidder.email ?? "").trim());
      setPhone(formatUsPhoneDisplay(bidder.phone ?? "") || "");
      setError(null);
    }
  }, [open, bidder]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!bidder) return;
      setError(null);

      const trimmedEmail = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(trimmedEmail)) {
        setError("Please enter a valid email address.");
        return;
      }

      const phoneDigits = normalizeUsPhoneDigits(phone);
      if (phoneDigits.length > 0 && phoneDigits.length < 10) {
        setError("Phone number must include at least 10 digits.");
        return;
      }

      setIsSubmitting(true);
      try {
        const emailChanged =
          trimmedEmail !== (bidder.email ?? "").trim().toLowerCase();
        if (emailChanged) {
          const authResult = await adminUpdateBidderEmail(bidder.id, trimmedEmail);
          if (!authResult.success) {
            setError(authResult.error);
            return;
          }
        }

        await updateProfile(bidder.id, {
          email: trimmedEmail,
          phone: phoneDigits.length > 0 ? phoneDigits : null,
        });

        onSaved();
        onClose();
      } catch (err: unknown) {
        const res = (err as { response?: { data?: { message?: string } } })?.response;
        const msg = res?.data?.message;
        setError(
          typeof msg === "string" && msg.length > 0 && msg.length < 200
            ? msg
            : "Failed to save changes. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [bidder, email, phone, onClose, onSaved]
  );

  const handleModalClose = useCallback(() => {
    if (!isSubmitting) onClose();
  }, [isSubmitting, onClose]);

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title="Edit email & phone"
      description={`${bidder?.displayName ?? "Bidder"} · B${bidder?.bidderNumber ?? ""}`}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" form="edit-bidder-contact-form" disabled={isSubmitting} isLoading={isSubmitting}>
            Save
          </Button>
        </div>
      }
    >
      <form id="edit-bidder-contact-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isSubmitting}
        />
        <Input
          label="Phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(555) 555-5555"
          disabled={isSubmitting}
        />
        {error && (
          <p className={typography.error} role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
