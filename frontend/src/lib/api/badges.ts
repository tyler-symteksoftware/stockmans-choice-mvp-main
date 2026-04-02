import apiClient from "./client";
import type { Badge } from "@/lib/types";

export async function getAllBadges(): Promise<Badge[]> {
  const response = await apiClient.get<Badge[]>(
    "/rest/v1/badges?select=*"
  );
  return response.data;
}

interface LotBadgeJoinRow {
  badgeId: number;
  badges: Badge;
}

export async function getBadgesForLot(lotId: number): Promise<Badge[]> {
  const response = await apiClient.get<LotBadgeJoinRow[]>(
    `/rest/v1/lot_badges?lot_id=eq.${lotId}&select=badge_id,badges(*)`
  );
  return response.data.map((row) => row.badges);
}

export async function assignBadgeToLot(
  lotId: number,
  badgeId: number
): Promise<void> {
  await apiClient.post(
    "/rest/v1/lot_badges",
    { lotId, badgeId },
    { headers: { Prefer: "return=representation" } }
  );
}

export async function removeBadgeFromLot(
  lotId: number,
  badgeId: number
): Promise<void> {
  await apiClient.delete(
    `/rest/v1/lot_badges?lot_id=eq.${lotId}&badge_id=eq.${badgeId}`
  );
}
