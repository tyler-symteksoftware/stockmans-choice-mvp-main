import type { MediaLink } from "./media";

/**
 * Lot lifecycle status (auction state).
 */
export const LOT_LIFECYCLE_STATUS = {
  DRAFT: "draft",
  ACTIVE: "active",
  PENDING_CLOSE: "pending_close",
  CLOSED: "closed",
  WITHDRAWN: "withdrawn",
} as const;

export type LotLifecycleStatus =
  (typeof LOT_LIFECYCLE_STATUS)[keyof typeof LOT_LIFECYCLE_STATUS];

/**
 * Post-close status (fulfillment state).
 */
export const LOT_POST_CLOSE_STATUS = {
  FUNDS_RECEIVED: "funds_received",
  LIVESTOCK_RELEASED: "livestock_released",
  LIVESTOCK_TRANSFERRED: "livestock_transferred",
  SELLER_PAID: "seller_paid",
  COMMISSION_PAID: "commission_paid",
} as const;

export type LotPostCloseStatus =
  (typeof LOT_POST_CLOSE_STATUS)[keyof typeof LOT_POST_CLOSE_STATUS];

/**
 * Post-close status for Close Lot workflow (simplified fulfillment).
 */
export type PostCloseStatus =
  | "pending_payment"
  | "paid"
  | "ready_for_pickup"
  | "completed";

export const POST_CLOSE_STATUS_LABELS: Record<PostCloseStatus, string> = {
  pending_payment: "Pending payment",
  paid: "Paid",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
};

export type LotStatus = LotLifecycleStatus | LotPostCloseStatus | PostCloseStatus;

export const LOT_STATUS_LABELS: Record<LotStatus, string> = {
  [LOT_LIFECYCLE_STATUS.DRAFT]: "Draft",
  [LOT_LIFECYCLE_STATUS.ACTIVE]: "Active",
  [LOT_LIFECYCLE_STATUS.PENDING_CLOSE]: "Pending Close",
  [LOT_LIFECYCLE_STATUS.CLOSED]: "Closed",
  [LOT_LIFECYCLE_STATUS.WITHDRAWN]: "Withdrawn",
  [LOT_POST_CLOSE_STATUS.FUNDS_RECEIVED]: "Funds Received",
  [LOT_POST_CLOSE_STATUS.LIVESTOCK_RELEASED]: "Livestock Released",
  [LOT_POST_CLOSE_STATUS.LIVESTOCK_TRANSFERRED]: "Livestock Transferred",
  [LOT_POST_CLOSE_STATUS.SELLER_PAID]: "Seller Paid",
  [LOT_POST_CLOSE_STATUS.COMMISSION_PAID]: "Commission Paid",
  pending_payment: "Pending payment",
  paid: "Paid",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
};

export type LotSex = "bull" | "cow" | "heifer" | "steer" | "calf" | "mixed";

/** Fixed lot categories (stored as display text in DB). */
export const LOT_CATEGORIES = [
  "OPEN HEIFERS",
  "BRED HEIFERS",
  "1ST CALF HEIFER PAIRS (OPEN)",
  "1ST CALF HEIFER PAIRS (EXPOSED)",
  "BRED COWS",
  "COWS WITH CALVES (OPEN)",
  "COWS WITH CALVES (EXPOSED)",
  "REGISTERED BULLS",
] as const;

export type LotCategory = (typeof LOT_CATEGORIES)[number];

export function isLotCategory(value: string | null | undefined): value is LotCategory {
  return value != null && (LOT_CATEGORIES as readonly string[]).includes(value);
}

export interface Lot {
  id: number;
  title: string;
  description: string;
  /** Livestock category (was breed_type in DB). */
  category: string | null;
  sex: LotSex;
  age: string | null;
  headCount: number | null;
  frame: string | null;
  flesh: string | null;
  horns: string | null;
  weightVariance: string | null;
  netWeightLbs: number | null;
  grossWeightLbs: number | null;
  shrinkPct: number | null;
  freightAdjustment: number | null;
  weighingConditions: string | null;
  slidePerCwt: number | null;
  origin: string | null;
  region: number | null;
  currentLocation: string | null;
  addressCity: string | null;
  addressState: string | null;
  deliveryStart: string | null;
  deliveryEnd: string | null;
  deliveryTerms: string | null;
  isOversized: boolean;
  vaccinations: string | null;
  implant: string | null;
  implantDate: string | null;
  feed: string | null;
  ageSourceVerified: boolean;
  sellerId: number | null;
  sellerName?: string | null;
  sellers?: { id: number; name: string } | null;
  pregnancyStatus: string | null;
  pregnancySire: string | null;
  territoryId: number | null;
  currentPrice: number | null;
  /** Asking price (API field `buy_now_price`). */
  buyNowPrice: number | null;
  finalPrice: number | null;
  winningBidderId: number | null;
  status: LotStatus;
  postCloseStatus?: LotPostCloseStatus | PostCloseStatus | null;
  mediaLinks: MediaLink[];
  lotBadges?: { badgeId: number; badges: { id: number; name: string; imageUrl: string } }[];
  comments: string | null;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Extract flat badge array from the nested lotBadges join response. */
export function extractBadges(lot: Lot): { id: number; name: string; imageUrl: string }[] {
  if (!lot.lotBadges) return [];
  return lot.lotBadges.map((lb) => lb.badges);
}

export interface LotFormValues {
  title: string;
  sellerId: number | null;
  category: string;
  headCount: number | null;
  age: string;
  currentLocation: string;
  territoryId: number | null;
  sex: string;
  netWeightLbs: number | null;
  pregnancyStatus: string;
  pregnancySire: string;
  description: string;
  /** Asking price (API field `buy_now_price`). */
  buyNowPrice: number | null;
}

export interface BidRecord {
  id: string;
  lotId: number;
  bidderId: number;
  amount: number;
  createdAt: string;
}
