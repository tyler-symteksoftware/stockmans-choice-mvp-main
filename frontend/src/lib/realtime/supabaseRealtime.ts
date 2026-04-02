import {
  RealtimeClient,
  type RealtimeChannel,
} from "@supabase/realtime-js";
import { getAccessToken, onTokenRefresh, refreshAccessToken } from "@/lib/api/client";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ?? "";

let client: RealtimeClient | null = null;
let unsubTokenRefresh: (() => void) | null = null;

export function getRealtimeClient(): RealtimeClient {
  if (client) return client;

  // Supabase Realtime connects via WebSocket at /realtime/v1
  // Phoenix socket appends /websocket automatically
  const wsUrl = `${SUPABASE_URL.replace(/^http/, "ws")}/realtime/v1`;
  console.log("[supabaseRealtime] Creating client with URL:", wsUrl, "key:", SUPABASE_KEY?.slice(0, 20) + "...");

  client = new RealtimeClient(wsUrl, {
    params: { apikey: SUPABASE_KEY },
  });

  // Set initial auth token if available
  const token = getAccessToken();
  if (token) {
    client.setAuth(token);
  }

  // Keep realtime auth in sync with token refreshes
  unsubTokenRefresh = onTokenRefresh((newToken) => {
    client?.setAuth(newToken);
  });

  client.connect();

  return client;
}

/**
 * Refresh the access token and update the realtime client's auth.
 * Returns true if the token was successfully refreshed.
 */
export async function refreshRealtimeAuth(): Promise<boolean> {
  const newToken = await refreshAccessToken();
  if (newToken && client) {
    client.setAuth(newToken);
    return true;
  }
  return false;
}

export function removeChannel(channel: RealtimeChannel): void {
  if (client) {
    client.removeChannel(channel);
  }
}

export function disconnectRealtime(): void {
  if (client) {
    client.disconnect();
    client = null;
  }
  if (unsubTokenRefresh) {
    unsubTokenRefresh();
    unsubTokenRefresh = null;
  }
}
