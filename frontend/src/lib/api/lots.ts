import apiClient from "./client";
import type { Lot } from "@/lib/types/lot";
import { LOT_LIFECYCLE_STATUS } from "@/lib/types/lot";

export interface GetActiveLotsOptions {
  category?: string;
  currentLocation?: string;
  limit?: number;
  offset?: number;
}

export interface GetActiveLotsResult {
  lots: Lot[];
  totalCount: number;
}

export async function getActiveLots(
  options: GetActiveLotsOptions = {}
): Promise<GetActiveLotsResult> {
  const params = new URLSearchParams();
  params.set("status", "eq.active");
  params.set("order", "created_at.desc");
  params.set("select", "*,media_links(*),lot_badges(badge_id,badges(*)),sellers(id,name)");
  params.set("media_links.order", "sequence_order.asc");

  if (options.category) {
    params.set("category", `eq.${options.category}`);
  }
  if (options.currentLocation) {
    params.set("current_location", `eq.${options.currentLocation}`);
  }
  if (options.limit != null) {
    params.set("limit", String(options.limit));
  }
  if (options.offset != null) {
    params.set("offset", String(options.offset));
  }

  const response = await apiClient.get<Lot[]>(
    `/rest/v1/lots?${params.toString()}`,
    { headers: { Prefer: "count=exact" } }
  );

  const contentRange = response.headers["content-range"] ?? "";
  const totalMatch = contentRange.match(/\/(\d+)/);
  const totalCount = totalMatch ? Number(totalMatch[1]) : response.data.length;

  return { lots: response.data, totalCount };
}

export async function getLotById(id: number): Promise<Lot | null> {
  const response = await apiClient.get<Lot[]>(
    `/rest/v1/lots?id=eq.${id}&select=*,media_links(*),lot_badges(badge_id,badges(*)),sellers(id,name)&media_links.order=sequence_order.asc`
  );
  return response.data[0] ?? null;
}

/** Fetch lots for the public listing, sorted server-side: active/pending_close first, then closed, each group newest-first. */
export async function getPublicLots(): Promise<Lot[]> {
  const response = await apiClient.get<Lot[]>(
    "/rest/v1/lots_public_display?select=*,media_links(*),lot_badges(badge_id,badges(*))&order=status_priority.asc,created_at.desc&media_links.order=sequence_order.asc"
  );
  return response.data;
}

export async function getAllLots(): Promise<Lot[]> {
  const response = await apiClient.get<Lot[]>(
    "/rest/v1/lots?select=*,media_links(*),lot_badges(badge_id,badges(*)),sellers(id,name)&order=created_at.desc&media_links.order=sequence_order.asc"
  );
  return response.data;
}

export async function createLot(
  data: Partial<Omit<Lot, "id" | "createdAt" | "updatedAt">>
): Promise<Lot> {
  const response = await apiClient.post<Lot[]>("/rest/v1/lots", data, {
    headers: { Prefer: "return=representation" },
  });
  return response.data[0];
}

export async function updateLot(
  id: number,
  data: Partial<Omit<Lot, "id" | "createdAt" | "updatedAt">>
): Promise<Lot> {
  const response = await apiClient.patch<Lot[]>(
    `/rest/v1/lots?id=eq.${id}&select=*,media_links(*),lot_badges(badge_id,badges(*)),sellers(id,name)&media_links.order=sequence_order.asc`,
    data,
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function deleteLot(id: number): Promise<void> {
  await apiClient.delete(`/rest/v1/lots?id=eq.${id}`);
}

/**
 * TEMPORARY: Set lot to pending_close and update currentPrice.
 * Used when a bid meets or exceeds the asking price.
 * Backend will likely handle this via trigger/function later.
 */
export async function setLotPendingCloseTemporary(
  lotId: number,
  currentPrice: number
): Promise<Lot> {
  return updateLot(lotId, {
    status: LOT_LIFECYCLE_STATUS.PENDING_CLOSE,
    currentPrice,
  });
}
