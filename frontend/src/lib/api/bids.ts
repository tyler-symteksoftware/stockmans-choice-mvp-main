import axios from "axios";
import apiClient from "./client";
import type { BidRecord } from "@/lib/types/lot";

/**
 * Parse a PostgREST error response from a PostgreSQL trigger exception (P0001).
 * Returns the user-friendly message from the trigger, or a generic fallback.
 */
function parseBidError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.code === "P0001" && typeof data.message === "string") {
      return data.message;
    }
  }
  return "Failed to place bid. Please try again.";
}

export async function getBidsForLot(lotId: number): Promise<BidRecord[]> {
  const response = await apiClient.get<BidRecord[]>(
    `/rest/v1/bids?lot_id=eq.${lotId}&order=created_at.desc`
  );
  return response.data;
}

export async function getBidsForBidder(bidderId: number): Promise<BidRecord[]> {
  const response = await apiClient.get<BidRecord[]>(
    `/rest/v1/bids?bidder_id=eq.${bidderId}&order=created_at.desc`
  );
  return response.data;
}

export async function placeBid(
  lotId: number,
  bidderId: number,
  amount: number
): Promise<BidRecord> {
  try {
    const response = await apiClient.post<BidRecord[]>(
      "/rest/v1/bids",
      { lotId, bidderId, amount },
      { headers: { Prefer: "return=representation" } }
    );
    return response.data[0];
  } catch (error: unknown) {
    throw new Error(parseBidError(error));
  }
}
