"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import {
  modalOverlay,
  modalBackdrop,
  modalPanel,
  modalTitle,
  modalDescription,
  modalActions,
  modalButtonSecondary,
  modalButtonPrimary,
  modalButtonDanger,
} from "@/styles/uiVariants";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  /** When true, confirm button is disabled (e.g. while submitting). */
  confirmDisabled?: boolean;
  /** When true, cancel / backdrop / Escape are ignored (e.g. while submitting). */
  cancelDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  confirmDisabled = false,
  cancelDisabled = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open || cancelDisabled) return;
      if (e.key === "Escape") onCancel();
    },
    [open, onCancel, cancelDisabled]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!open) return null;

  const content = (
    <div
      className={modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div
        className={modalBackdrop}
        aria-hidden
        onClick={() => {
          if (!cancelDisabled) onCancel();
        }}
      />
      <div className={modalPanel}>
        <h2 id="confirm-dialog-title" className={modalTitle}>
          {title}
        </h2>
        <p id="confirm-dialog-desc" className={modalDescription}>
          {message}
        </p>
        <div className={modalActions}>
          <button
            type="button"
            onClick={onCancel}
            disabled={cancelDisabled}
            className={modalButtonSecondary}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={variant === "danger" ? modalButtonDanger : modalButtonPrimary}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
