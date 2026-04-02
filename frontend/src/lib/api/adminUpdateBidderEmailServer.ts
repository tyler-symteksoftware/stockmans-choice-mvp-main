"use server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export type AdminUpdateBidderEmailResult =
  | { success: true }
  | { success: false; error: string };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Updates auth.users email for a bidder (Admin API + service role).
 * Caller should then PATCH profiles to keep email denormalized.
 */
export async function adminUpdateBidderEmail(
  userId: string,
  email: string
): Promise<AdminUpdateBidderEmailResult> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    console.error("[adminUpdateBidderEmail] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
    return { success: false, error: "Server configuration error." };
  }

  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({
        email: trimmed,
        email_confirm: true,
      }),
    });
  } catch (e) {
    console.error("[adminUpdateBidderEmail] Fetch error:", e);
    return { success: false, error: "Could not reach auth service." };
  }

  if (!res.ok) {
    const errBody = await res.text();
    let msg = "Failed to update email.";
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
        if (
          raw.toLowerCase().includes("already") ||
          raw.toLowerCase().includes("registered")
        ) {
          msg = "An account with this email already exists.";
        } else {
          msg = raw;
        }
      }
    } catch {
      // keep default
    }
    console.error("[adminUpdateBidderEmail] Failed:", res.status, errBody);
    return { success: false, error: msg };
  }

  return { success: true };
}
