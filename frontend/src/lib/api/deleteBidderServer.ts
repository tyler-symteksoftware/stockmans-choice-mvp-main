"use server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type DeleteBidderAuthUserResult =
  | { success: true }
  | { success: false; error: string };

type ProfileRow = { bidder_number: number; role: string };

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  const errBody = await res.text();
  try {
    const parsed = JSON.parse(errBody) as {
      msg?: string;
      message?: string;
      error_description?: string;
    };
    const raw = (
      parsed.msg ??
      parsed.message ??
      parsed.error_description ??
      errBody
    ).trim();
    if (typeof raw === "string" && raw.length > 0 && raw.length < 200) {
      return raw;
    }
  } catch {
    // ignore
  }
  return fallback;
}

/**
 * Removes a bidder: clears `lots.winning_bidder_id`, deletes their `bids` rows,
 * then deletes the Auth user. `public.profiles` cascades from `auth.users`.
 */
export async function deleteBidderAuthUser(
  userId: string
): Promise<DeleteBidderAuthUserResult> {
  const id = userId.trim();
  if (!id || !UUID_RE.test(id)) {
    return { success: false, error: "Invalid account id." };
  }

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    console.error(
      "[deleteBidderAuthUser] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    );
    return { success: false, error: "Server configuration error." };
  }

  const serviceHeaders = {
    Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    apikey: SERVICE_ROLE_KEY,
  } as const;

  let profile: ProfileRow | undefined;
  try {
    const profRes = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(id)}&select=bidder_number,role`,
      { headers: { ...serviceHeaders } }
    );
    if (profRes.ok) {
      const rows = (await profRes.json()) as ProfileRow[];
      profile = rows[0];
    }
  } catch (e) {
    console.error("[deleteBidderAuthUser] Profile fetch error:", e);
    return { success: false, error: "Could not load account details." };
  }

  if (profile && profile.role !== "bidder") {
    return {
      success: false,
      error: "Only bidder accounts can be removed from this page.",
    };
  }

  if (profile) {
    const bn = profile.bidder_number;
    try {
      const patchLots = await fetch(
        `${SUPABASE_URL}/rest/v1/lots?winning_bidder_id=eq.${bn}`,
        {
          method: "PATCH",
          headers: {
            ...serviceHeaders,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({ winning_bidder_id: null }),
        }
      );
      if (!patchLots.ok) {
        const msg = await readErrorMessage(
          patchLots,
          "Could not update lots referencing this bidder."
        );
        return { success: false, error: msg };
      }

      const delBids = await fetch(
        `${SUPABASE_URL}/rest/v1/bids?bidder_id=eq.${bn}`,
        {
          method: "DELETE",
          headers: {
            ...serviceHeaders,
            Prefer: "return=minimal",
          },
        }
      );
      if (!delBids.ok) {
        const msg = await readErrorMessage(
          delBids,
          "Could not remove bids for this bidder."
        );
        return { success: false, error: msg };
      }
    } catch (e) {
      console.error("[deleteBidderAuthUser] Data cleanup error:", e);
      return { success: false, error: "Could not clear bidder data before removal." };
    }
  }

  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, {
      method: "DELETE",
      headers: { ...serviceHeaders },
    });
  } catch (e) {
    console.error("[deleteBidderAuthUser] Auth fetch error:", e);
    return { success: false, error: "Could not reach auth service." };
  }

  if (!res.ok && res.status !== 404) {
    const msg = await readErrorMessage(res, "Failed to remove bidder account.");
    console.error("[deleteBidderAuthUser] Auth delete failed:", res.status, msg);
    return { success: false, error: msg };
  }

  return { success: true };
}
