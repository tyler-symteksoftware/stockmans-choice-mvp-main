/**
 * Centralized route paths and redirect targets for auth/routing.
 * Landing page = View Lots (home).
 */

export const ROUTES = {
  home: "/",
  /** Public registration (JotForm embeds); linked in navbar when logged out. */
  register: "/register",
  admin: "/admin",
  adminLots: "/admin/lots",
  adminLotNew: "/admin/lots/new",
  adminLotEdit: (id: string) => `/admin/lots/${encodeURIComponent(id)}/edit` as const,
  adminBidders: "/admin/bidders",
  adminTerritories: "/admin/territories",
  adminSellers: "/admin/sellers",
  adminVaccines: "/admin/vaccines",
  bidderDashboard: "/bidder/dashboard",
  bidderSavedLots: "/bidder/saved-lots",
  /** Expand lot on landing page (same page). */
  lotExpand: (id: string) => `/?lot=${encodeURIComponent(id)}` as const,
} as const;

export const REDIRECTS = {
  /** Unauthenticated users are sent to home (login via modal). */
  unauthenticated: ROUTES.home,
  adminDefault: ROUTES.admin,
  bidderDefault: ROUTES.bidderDashboard,
  adminAfterLogin: ROUTES.admin,
} as const;
