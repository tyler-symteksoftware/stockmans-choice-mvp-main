export type {
  Lot,
  LotFormValues,
  LotLifecycleStatus,
  LotPostCloseStatus,
  PostCloseStatus,
  LotStatus,
  LotSex,
  LotCategory,
  BidRecord,
} from "./lot";
export {
  POST_CLOSE_STATUS_LABELS,
  extractBadges,
  LOT_CATEGORIES,
  isLotCategory,
} from "./lot";
export type { BidderCreateInput } from "./bidder";
export {
  LOT_LIFECYCLE_STATUS,
  LOT_POST_CLOSE_STATUS,
  LOT_STATUS_LABELS,
} from "./lot";

export interface Badge {
  id: number;
  name: string;
  imageUrl: string;
}

export interface LotBadge {
  lotId: number;
  badgeId: number;
}

export interface Vaccine {
  id: string;
  name: string;
}

export interface LotVaccine {
  lotId: number;
  vaccineId: string;
}

export type { MediaLink } from "./media";
export type { Territory } from "./territory";
export type { LotNote } from "./lot-note";
export type { Seller } from "./seller";
