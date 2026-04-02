/**
 * Centralized UI variant class names.
 * Use with cn() in components. Theme colors from globals.css (--primary, --ink, etc.).
 */

import { borderRadius, shadows, spacing, border, typography, focusRing } from "./tokens";

// ---- Button ----
export const buttonVariants = {
  primary:
    "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] focus-visible:ring-[var(--primary)]",
  secondary:
    "bg-[var(--surface-muted)] text-[var(--ink)] hover:opacity-90 focus-visible:ring-[var(--ink-muted)]",
  outline:
    "border-2 border-[var(--border)] bg-transparent hover:bg-[var(--surface-muted)] focus-visible:ring-[var(--ink-muted)]",
  ghost:
    "bg-transparent hover:bg-[var(--surface-muted)] focus-visible:ring-[var(--ink-muted)]",
  destructive:
    "bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600",
  success:
    "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)] hover:opacity-90 focus-visible:ring-[var(--color-status-success-text)]",
} as const;

export const buttonSizes = {
  sm: "px-3 py-1.5 text-sm rounded-none",
  md: "px-4 py-2 text-sm font-medium rounded-none",
  lg: "px-6 py-3 text-base font-medium rounded-none",
} as const;

export const buttonBase =
  "inline-flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

/** Fixed footprint for Bid action buttons (card + expanded lot). */
export const lotBidActionButtonClass =
  "w-[5.5rem] justify-center shrink-0 font-medium";

// ---- Card ----
export const cardVariants = {
  default: `rounded-none ${border.default} bg-white ${shadows.sm}`,
} as const;

export const cardHeader =
  `${border.b} px-6 py-4`;
export const cardTitle = typography.cardTitle;
export const cardContent = "px-6 py-4";
export const cardFooter =
  `${border.t} px-6 py-4 flex items-center gap-2`;

// ---- Badge (base; status colors from statusStyles) ----
export const badgeBase =
  "inline-flex items-center rounded-none px-2.5 py-0.5 text-xs font-medium";

export const badgeVariants = {
  default: "bg-[var(--surface-muted)] text-[var(--ink)]",
  draft: "bg-[var(--surface-muted)] text-[var(--ink)]",
  active: "bg-[var(--color-status-active-bg)] text-[var(--color-status-active-text)]",
  closed: "bg-[var(--color-status-closed-bg)] text-[var(--color-status-closed-text)]",
  withdrawn: "bg-[var(--color-status-withdrawn-bg)] text-[var(--color-status-withdrawn-text)]",
  success: "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]",
  warning: "bg-[var(--color-status-closed-bg)] text-[var(--color-status-closed-text)]",
} as const;

// ---- Table ----
export const tableWrapper = "overflow-x-auto";
export const tableBase = "w-full text-left text-sm";
export const tableBaseFixed = "w-full min-w-0 table-fixed text-left text-sm";
export const tableHeaderRow =
  `${border.b} bg-[var(--surface-muted)]`;
export const tableHeaderCell =
  "px-6 py-3 font-medium text-[var(--ink)]";
export const tableHeaderCellCompact =
  "px-3 py-2 font-medium text-[var(--ink)]";
export const tableRow =
  `${border.b} ${border.lastBorder0}`;
export const tableCell = "px-6 py-3 text-[var(--ink)]";
export const tableCellHighlight = "px-6 py-3 font-medium text-[var(--ink)]";
export const tableCellCompact = "min-w-0 px-3 py-2 text-[var(--ink)] break-words";
export const tableCellHighlightCompact = "min-w-0 px-3 py-2 font-medium text-[var(--ink)] break-words";
export const tableCellActions = "min-w-0 px-3 py-2 text-[var(--ink)] whitespace-nowrap";

// ---- Input / Select ----
export const inputBase =
  "block w-full rounded-none border bg-white px-3 py-2 text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] disabled:opacity-50 border-[var(--border)]";
export const inputError =
  "border-red-500 focus:border-red-500 focus:ring-red-500";
export const formLabel = typography.labelBlock;

// ---- Modal / Dialog ----
export const modalOverlay = "fixed inset-0 z-50 flex items-center justify-center p-4";
export const modalOverlayAnimation = "transition-opacity duration-200 ease-out";
export const modalBackdrop = "absolute inset-0 bg-black/50";
export const modalBackdropAnimation = "transition-opacity duration-200";
export const modalPanel =
  `relative w-full max-w-md rounded-none ${border.default} bg-white p-6 ${shadows.md} focus:outline-none`;
export const modalPanelAnimation = "transition-[transform,opacity] duration-200 ease-out";
export const modalPanelEnter = "opacity-100 scale-100";
export const modalPanelExit = "opacity-0 scale-95";
export const modalHeader = "border-b border-[var(--border)] pb-4 mb-4";
export const modalFooter = "border-t border-[var(--border)] pt-4 mt-4 flex justify-end gap-3";
export const modalTitle =
  "sca-page-heading text-lg font-bold uppercase tracking-wide";
export const modalDescription = "mt-2 text-[var(--ink-muted)]";
export const modalActions = "mt-6 flex justify-end gap-3";

export const modalButtonSecondary =
  `rounded-none ${border.default} bg-white px-4 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] ${focusRing.default}`;
export const modalButtonPrimary =
  "rounded-none px-4 py-2 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] focus-visible:ring-[var(--primary)]";
export const modalButtonDanger =
  "rounded-none px-4 py-2 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 bg-red-600 hover:bg-red-700 focus-visible:ring-red-600";

// ---- Section / Layout ----
export const sectionContainer = "space-y-8";
export const sectionContainerSm = "space-y-6";
export const pageHeader = "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between";
export const pageHeading = typography.pageTitle;
export const pageSubtitle = typography.pageSubtitle;

// ---- Link (text link style) ----
export const linkPrimary =
  "text-sm font-medium text-[var(--primary)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 rounded-none";

// ---- Pagination ----
export const paginationNav = "flex items-center justify-center gap-2";
export const paginationButton =
  `rounded-none ${border.default} bg-white px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]`;
export const paginationLabel = "px-3 py-2 text-sm text-[var(--ink-muted)]";

// ---- Filter panel / Aside ----
export const filterPanel =
  `space-y-6 rounded-none ${border.default} bg-white p-5 ${shadows.sm} lg:sticky lg:top-24 lg:self-start`;
export const filterClearLink =
  "text-xs font-medium text-[var(--primary)] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-none";

// ---- Empty state / Content box ----
export const emptyStateBox =
  `rounded-none ${border.default} bg-white p-12 text-center ${shadows.sm}`;

// ---- Lot card (clickable card) ----
export const lotCard =
  `flex flex-col overflow-hidden rounded-none bg-white shadow-[0_0_10px_4px_rgba(0,0,0,0.28)] transition-shadow hover:shadow-[0_0_16px_6px_rgba(0,0,0,0.34)] ${focusRing.default}`;
export const lotCardHeader =
  "flex flex-wrap items-center gap-x-4 gap-y-1 bg-[var(--surface-muted)] px-4 py-3 lg:px-5";
export const lotCardTitle =
  "sca-page-heading min-w-0 flex-1 text-base font-bold uppercase tracking-wide";
export const lotCardMeta = "shrink-0 text-xs text-[var(--ink-muted)]";

// ---- Lightbox ----
export const lightboxOverlay = "fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4";
export const lightboxButton =
  "rounded-none bg-white/10 p-2 text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white";
