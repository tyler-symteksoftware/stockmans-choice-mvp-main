"use server";

import crypto from "crypto";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Generate a secure random password: 14 chars, mixed case, numbers, symbols. */
function generateSecurePassword(): string {
  const length = 14;
  const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lowercase = "abcdefghjkmnpqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%&*";
  const all = uppercase + lowercase + numbers + symbols;
  const bytes = crypto.randomBytes(length);
  let result = "";
  result += uppercase[bytes[0]! % uppercase.length];
  result += lowercase[bytes[1]! % lowercase.length];
  result += numbers[bytes[2]! % numbers.length];
  result += symbols[bytes[3]! % symbols.length];
  for (let i = 4; i < length; i++) {
    result += all[bytes[i]! % all.length];
  }
  return result
    .split("")
    .sort(() => (crypto.randomBytes(1)[0] ?? 0) - 128)
    .join("");
}

export interface CreateBidderServerInput {
  email: string;
  displayName: string;
  bidderNumber: string;
}

export type CreateBidderServerResult =
  | { success: true; userId: string; email: string; displayName: string; bidderNumber: number }
  | { success: false; error: string };

/**
 * Server-only: create auth user using service role. Profile is inserted by the client via apiClient (admin session).
 */
export async function createBidderServer(
  data: CreateBidderServerInput
): Promise<CreateBidderServerResult> {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    console.error("[createBidderServer] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.");
    return { success: false, error: "Server configuration error. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." };
  }

  const email = data.email.trim();
  const displayName = data.displayName.trim();
  const bidderNumber =
    typeof data.bidderNumber === "string"
      ? parseInt(data.bidderNumber.replace(/\D/g, ""), 10)
      : typeof data.bidderNumber === "number"
        ? Math.floor(data.bidderNumber)
        : NaN;

  if (!email || !displayName || !Number.isFinite(bidderNumber) || bidderNumber < 0) {
    return {
      success: false,
      error: "Email, display name, and a valid bidder number are required.",
    };
  }

  const password = generateSecurePassword();

  let createUserRes: Response;
  try {
    createUserRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      apikey: SERVICE_ROLE_KEY,
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    }),
  });
  } catch (e) {
    console.error("[createBidderServer] Auth fetch error:", e);
    return { success: false, error: "Could not reach auth service. Check SUPABASE_URL and network." };
  }

  if (!createUserRes.ok) {
    const errBody = await createUserRes.text();
    let msg = "Something went wrong. Please try again.";
    try {
      const parsed = JSON.parse(errBody) as { msg?: string; message?: string; error_description?: string };
      const raw = (parsed.msg ?? parsed.message ?? parsed.error_description ?? errBody).trim();
      if (typeof raw === "string" && raw.length > 0 && raw.length < 200) {
        if (raw.toLowerCase().includes("already been registered") || raw.toLowerCase().includes("already exists")) {
          msg = "An account with this email already exists.";
        } else {
          msg = raw;
        }
      }
    } catch {
      // use default msg
    }
    console.error("[createBidderServer] Auth create user failed:", createUserRes.status, errBody);
    return { success: false, error: msg };
  }

  let userId: string;
  try {
    const userData = (await createUserRes.json()) as { id: string };
    userId = userData.id;
    if (!userId) throw new Error("Missing user id");
  } catch (e) {
    console.error("[createBidderServer] Auth response parse error:", e);
    return { success: false, error: "Something went wrong. Please try again." };
  }

  return { success: true, userId, email, displayName, bidderNumber };
}
