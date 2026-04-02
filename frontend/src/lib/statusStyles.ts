import type {
  LotLifecycleStatus,
  LotPostCloseStatus,
  PostCloseStatus,
} from "@/lib/types";
import {
  LOT_LIFECYCLE_STATUS,
  LOT_POST_CLOSE_STATUS,
  POST_CLOSE_STATUS_LABELS,
} from "@/lib/types";

/** Re-export for consumers that only need status types. */
export type { LotLifecycleStatus, LotPostCloseStatus, PostCloseStatus };

export type LotStatus = LotLifecycleStatus | LotPostCloseStatus | PostCloseStatus;

export interface StatusStyle {
  /** Tailwind-compatible class string for background and text. */
  className: string;
  /** Accessible label for the status. */
  label: string;
}

/** CSS variables from globals.css for status colors */
const LOT_LIFECYCLE_STYLES: Record<LotLifecycleStatus, StatusStyle> = {
  [LOT_LIFECYCLE_STATUS.DRAFT]: {
    className: "bg-[var(--surface-muted)] text-[var(--ink)]",
    label: "Draft",
  },
  [LOT_LIFECYCLE_STATUS.ACTIVE]: {
    className: "bg-[var(--color-status-active-bg)] text-[var(--color-status-active-text)]",
    label: "Active",
  },
  [LOT_LIFECYCLE_STATUS.PENDING_CLOSE]: {
    className: "bg-[var(--color-status-closed-bg)] text-[var(--color-status-closed-text)]",
    label: "Closed",
  },
  [LOT_LIFECYCLE_STATUS.CLOSED]: {
    className: "bg-[var(--color-status-closed-bg)] text-[var(--color-status-closed-text)]",
    label: "Closed",
  },
  [LOT_LIFECYCLE_STATUS.WITHDRAWN]: {
    className: "bg-[var(--color-status-withdrawn-bg)] text-[var(--color-status-withdrawn-text)]",
    label: "Withdrawn",
  },
};

const POST_CLOSE_STYLES: Record<LotPostCloseStatus, StatusStyle> = {
  [LOT_POST_CLOSE_STATUS.FUNDS_RECEIVED]: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: "Funds Received",
  },
  [LOT_POST_CLOSE_STATUS.LIVESTOCK_RELEASED]: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: "Livestock Released",
  },
  [LOT_POST_CLOSE_STATUS.LIVESTOCK_TRANSFERRED]: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: "Livestock Transferred",
  },
  [LOT_POST_CLOSE_STATUS.SELLER_PAID]: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: "Seller Paid",
  },
  [LOT_POST_CLOSE_STATUS.COMMISSION_PAID]: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: "Commission Paid",
  },
};

const CLOSE_WORKFLOW_STYLES: Record<PostCloseStatus, StatusStyle> = {
  pending_payment: {
    className: "bg-amber-100 text-amber-900",
    label: POST_CLOSE_STATUS_LABELS.pending_payment,
  },
  paid: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: POST_CLOSE_STATUS_LABELS.paid,
  },
  ready_for_pickup: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: POST_CLOSE_STATUS_LABELS.ready_for_pickup,
  },
  completed: {
    className: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
    label: POST_CLOSE_STATUS_LABELS.completed,
  },
};

/**
 * Returns the style and label for a lot lifecycle or post-close status.
 * Use for badges and other status UI.
 */
export function getLotStatusStyles(status: LotStatus): StatusStyle {
  if (status in LOT_LIFECYCLE_STYLES) {
    return LOT_LIFECYCLE_STYLES[status as LotLifecycleStatus];
  }
  if (status in CLOSE_WORKFLOW_STYLES) {
    return CLOSE_WORKFLOW_STYLES[status as PostCloseStatus];
  }
  return POST_CLOSE_STYLES[status as LotPostCloseStatus];
}

/**
 * Returns the style and label for a post-close (fulfillment) status only.
 */
export function getPostCloseStatusStyles(
  status: LotPostCloseStatus
): StatusStyle {
  return POST_CLOSE_STYLES[status];
}

export { LOT_LIFECYCLE_STATUS, LOT_POST_CLOSE_STATUS };
