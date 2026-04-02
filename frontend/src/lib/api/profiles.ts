import apiClient from "./client";
import { createBidderServer } from "./createBidderServer";
import { normalizeUsPhoneDigits } from "@/lib/utils/format";

export interface Profile {
  id: string;
  bidderNumber: number;
  displayName: string;
  role: string;
  email: string;
  /** Contact phone when set (omitted/null for legacy profiles). */
  phone?: string | null;
  /** Lot IDs saved by bidder; order preserved. */
  savedLotIds?: number[];
  createdAt: string;
  updatedAt: string;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const response = await apiClient.get<Profile[]>(
    `/rest/v1/profiles?id=eq.${userId}&select=*`
  );
  return response.data[0] ?? null;
}

export async function getBidderProfiles(): Promise<Profile[]> {
  const response = await apiClient.get<Profile[]>(
    "/rest/v1/profiles?role=eq.bidder&select=*&order=created_at.desc"
  );
  return response.data;
}

export async function updateProfile(
  userId: string,
  data: Partial<
    Pick<Profile, "displayName" | "role" | "savedLotIds" | "email" | "phone">
  >
): Promise<Profile> {
  const response = await apiClient.patch<Profile[]>(
    `/rest/v1/profiles?id=eq.${userId}`,
    data,
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

/** Replace saved lot IDs for the current bidder (full array). */
export async function updateProfileSavedLotIds(
  userId: string,
  savedLotIds: number[]
): Promise<void> {
  await apiClient.patch(
    `/rest/v1/profiles?id=eq.${userId}`,
    { savedLotIds },
    { headers: { Prefer: "return=minimal" } }
  );
}

export interface CreateBidderInput {
  email: string;
  phone: string;
  displayName: string;
  bidderNumber: string;
}

export interface CreateBidderResult {
  success: true;
  userId: string;
  email: string;
}

export interface CreateBidderError {
  success: false;
  error: string;
}

/**
 * Insert a profile row for a newly created auth user. Uses apiClient (admin session); requires RLS policy "Admins can create profiles for new users".
 */
async function insertProfileForNewBidder(
  userId: string,
  email: string,
  phone: string | null,
  displayName: string,
  bidderNumber: number
): Promise<void> {
  await apiClient.post("/rest/v1/profiles", {
    id: userId,
    email: email.trim(),
    phone,
    displayName,
    role: "bidder",
    bidderNumber,
  });
}

/**
 * Create a new bidder: server creates auth user (service_role), then we insert profile via apiClient (same as other profile access).
 * Password is generated on the server. Email to the new user is handled by another service.
 */
export async function createBidder(
  data: CreateBidderInput
): Promise<CreateBidderResult | CreateBidderError> {
  const result = await createBidderServer({
    email: data.email.trim(),
    displayName: data.displayName.trim(),
    bidderNumber: data.bidderNumber,
  });
  if (!result.success) {
    return { success: false, error: result.error };
  }
  const phoneDigits = normalizeUsPhoneDigits(data.phone);
  const phoneForProfile = phoneDigits.length > 0 ? phoneDigits : null;
  try {
    await insertProfileForNewBidder(
      result.userId,
      result.email,
      phoneForProfile,
      result.displayName,
      result.bidderNumber
    );
  } catch (err: unknown) {
    const res = (err as { response?: { data?: { message?: string; details?: string }; status?: number } })?.response;
    const status = res?.status;
    const data = res?.data;
    const details = typeof data?.details === "string" ? data.details : "";
    const message = data?.message ?? (err as { message?: string })?.message ?? "";
    const isConflict = status === 409 || /duplicate|unique|already exists/i.test(details + message);
    const msg = isConflict
      ? "This bidder number is already in use."
      : (message || "Failed to create profile. The user account was created; you may need to add their profile manually.");
    return { success: false, error: msg };
  }
  return { success: true, userId: result.userId, email: result.email };
}
