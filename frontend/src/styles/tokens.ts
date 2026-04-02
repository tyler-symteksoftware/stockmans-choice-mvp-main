/**
 * Centralized design tokens.
 * Use these in components and uiVariants — do NOT hardcode layout/spacing in JSX.
 */

export const spacing = {
  pageX: "px-4 sm:px-6 lg:px-8",
  pageY: "py-8",
  pageYSm: "py-2",
  section: "space-y-6",
  sectionLg: "space-y-8",
  cardPadding: "p-6",
  cardPaddingSm: "p-5",
  cell: "px-6 py-3",
  gap2: "gap-2",
  gap3: "gap-3",
  gap4: "gap-4",
  gap6: "gap-6",
  gap8: "gap-8",
} as const;

export const borderRadius = {
  sm: "rounded-none",
  md: "rounded-none",
  lg: "rounded-none",
  /** Pills/spinners only when a circle is required */
  full: "rounded-full",
} as const;

export const typography = {
  /** h1 — Avenir, brand brown, all caps (page titles). */
  pageTitle:
    "sca-page-heading text-2xl font-bold uppercase tracking-[0.08em]",
  /** Larger hero-style page title (e.g. catalog). */
  pageTitleLg:
    "sca-page-heading text-2xl font-bold uppercase tracking-[0.1em] sm:text-4xl",
  /** h2 directly under page title — black. */
  pageSubtitle: "mt-2 text-xl font-normal text-black",
  /** Card / section headings — Avenir + brand brown (not forced uppercase). */
  cardTitle: "sca-page-heading text-lg font-semibold",
  cardTitleMuted: "text-sm font-medium text-[var(--ink-muted)]",
  label: "text-sm font-medium text-[var(--ink)]",
  labelBlock: "mb-1 block text-sm font-medium text-[var(--ink)]",
  body: "text-[var(--ink)]",
  bodyMuted: "text-[var(--ink-muted)]",
  bodySm: "text-sm text-[var(--ink-muted)]",
  hint: "mt-1 text-sm text-stone-500",
  error: "mt-1 text-sm text-red-600",
  link: "text-sm font-medium text-[var(--primary)] hover:underline",
  linkMuted: "text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]",
  navLink: "text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]",
  filterHeading: "text-sm font-semibold uppercase tracking-wider text-[var(--ink-muted)]",
} as const;

export const fontWeights = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
} as const;

export const shadows = {
  sm: "shadow-sm",
  md: "shadow-lg",
} as const;

export const layout = {
  containerMax: "max-w-7xl",
  containerCenter: "mx-auto",
  container: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
  containerNarrow: "mx-auto max-w-md",
  headerHeight: "h-14",
  stickyTop: "lg:sticky lg:top-24 lg:self-start",
} as const;

export const transitions = {
  colors: "transition-colors",
  shadow: "transition-shadow",
} as const;

export const focusRing = {
  default:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
  rounded:
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 rounded-none",
} as const;

/** Header / nav bar — gold strip + dark bar (#171200) */
export const header = {
  /** Gold strip above the nav bar (8px, uses .sca-header-gold-strip in globals.css) */
  goldStrip: "sca-header-gold-strip",
  bar: "sca-header-bar shadow-sm",
  barSticky: "sticky top-0 z-10 sca-header-bar",
  inner:
    "mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8",
  brandLink: "flex min-w-0 items-center gap-3 text-[var(--header-text)]",
  brandTitle:
    "truncate text-sm font-semibold uppercase tracking-wide text-[var(--header-text)] sm:text-base lg:text-lg",
  brand: "text-lg font-semibold text-[var(--header-text)]",
  navShell:
    "flex min-h-10 flex-1 items-center justify-end",
  nav: "hidden flex-nowrap items-center justify-end gap-3 md:flex lg:gap-4",
  navButton:
    "cursor-pointer shrink-0 block h-[22px] text-[15px] leading-[21px] font-normal font-[var(--font-madefor-text),sans-serif] antialiased whitespace-nowrap text-[var(--header-text)] hover:text-[var(--header-text-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--header-text-hover)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--header-bg)] rounded-none",
  navButtonActive: "underline decoration-2 underline-offset-8",
  mobileMenuButton:
    "inline-flex h-10 w-10 items-center justify-center rounded-none text-[var(--header-text)] transition-colors hover:text-[var(--header-text-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--header-text-hover)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--header-bg)] md:hidden",
  mobileMenuPanel:
    "absolute right-0 top-[calc(100%+0.75rem)] z-20 w-64 origin-top-right rounded-none border border-white/10 bg-[#171200] p-3 shadow-xl transition-all duration-200 ease-out md:hidden",
  mobileMenuList: "flex flex-col gap-1",
  mobileMenuItem:
    "block cursor-pointer rounded-none px-3 py-2 text-sm font-medium text-[var(--header-text)] transition-colors hover:bg-white/5 hover:text-[var(--header-text-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--header-text-hover)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--header-bg)]",
  mobileMenuItemActive: "bg-white/5 underline decoration-2 underline-offset-4",
} as const;

export const border = {
  default: "border border-[var(--border)]",
  b: "border-b border-[var(--border)]",
  t: "border-t border-[var(--border)]",
  lastBorder0: "last:border-0",
} as const;
