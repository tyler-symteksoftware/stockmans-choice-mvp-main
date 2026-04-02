"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import {
  modalOverlay,
  modalOverlayAnimation,
  modalBackdrop,
  modalBackdropAnimation,
  modalPanel,
  modalPanelAnimation,
  modalPanelEnter,
  modalPanelExit,
  modalHeader,
  modalFooter,
  modalTitle,
} from "@/styles/uiVariants";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Optional description or subtitle below title */
  description?: ReactNode;
  /** Slot for primary content between header and footer */
  children: ReactNode;
  /** Footer content (e.g. action buttons). Omit for no footer. */
  footer?: ReactNode;
  /** Optional aria-describedby id for accessibility */
  ariaDescribedBy?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  ariaDescribedBy,
}: ModalProps) {
  const [visible, setVisible] = useState(false);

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
    if (open) {
      document.body.style.overflow = "hidden";
      const t = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(t);
        document.body.style.overflow = "";
      };
    }
    setVisible(false);
    document.body.style.overflow = "";
  }, [open]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  if (!open) return null;

  const content = (
    <div
      className={cn(
        modalOverlay,
        modalOverlayAnimation,
        visible ? "opacity-100" : "opacity-0"
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby={ariaDescribedBy ?? (description ? "modal-desc" : undefined)}
    >
      <div
        className={cn(
          modalBackdrop,
          modalBackdropAnimation,
          visible ? "opacity-100" : "opacity-0"
        )}
        aria-hidden
        onClick={onClose}
      />
      <div
        className={cn(
          modalPanel,
          modalPanelAnimation,
          visible ? modalPanelEnter : modalPanelExit
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={modalHeader}>
          <h2 id="modal-title" className={modalTitle}>
            {title}
          </h2>
          {description != null && (
            <div id="modal-desc" className="mt-1 text-sm text-[var(--ink-muted)]">
              {description}
            </div>
          )}
        </div>
        <div>{children}</div>
        {footer != null && <div className={modalFooter}>{footer}</div>}
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
