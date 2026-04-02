"use client";

import { useEffect, useRef, useState } from "react";
import {
  REALTIME_LISTEN_TYPES,
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT,
  REALTIME_SUBSCRIBE_STATES,
  type RealtimeChannel,
} from "@supabase/realtime-js";
import { getRealtimeClient, removeChannel, refreshRealtimeAuth } from "@/lib/realtime/supabaseRealtime";

export interface LotRealtimeChanges {
  currentPrice: number;
  winningBidderId: number | null;
  status: string;
  pendingCloseAt: string | null;
}

export interface UseLotRealtimeOptions {
  visibleLotIds: number[];
  onLotUpdate: (lotId: number, changes: LotRealtimeChanges) => void;
  onReconnect?: () => void;
  enabled?: boolean;
}

export interface UseLotRealtimeReturn {
  isConnected: boolean;
  isDisconnectedLong: boolean;
}

export function useLotRealtime({
  visibleLotIds,
  onLotUpdate,
  onReconnect,
  enabled = true,
}: UseLotRealtimeOptions): UseLotRealtimeReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isDisconnectedLong, setIsDisconnectedLong] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const disconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visibleIdsRef = useRef<Set<number>>(new Set(visibleLotIds));
  const onLotUpdateRef = useRef(onLotUpdate);
  const onReconnectRef = useRef(onReconnect);
  const lastPriceRef = useRef<Map<number, number>>(new Map());
  const wasDisconnectedRef = useRef(false);
  const retryCountRef = useRef(0);

  // Keep refs in sync without triggering resubscription
  useEffect(() => {
    visibleIdsRef.current = new Set(visibleLotIds);
  }, [visibleLotIds]);

  useEffect(() => {
    onLotUpdateRef.current = onLotUpdate;
  }, [onLotUpdate]);

  useEffect(() => {
    onReconnectRef.current = onReconnect;
  }, [onReconnect]);

  useEffect(() => {
    if (!enabled) return;

    // Guard: ignore status callbacks after cleanup
    let active = true;

    console.log("[useLotRealtime] Setting up channel");
    const client = getRealtimeClient();
    console.log("[useLotRealtime] connectionState:", client.connectionState());

    function handlePayload(payload: { new: Record<string, unknown> }) {
      if (!active) return;

      const row = payload.new as Record<string, unknown>;
      const lotId = Number(row.id);

      if (!visibleIdsRef.current.has(lotId)) return;

      const newPrice = Number(row.current_price);

      // Skip if we already have a higher or equal price for this lot
      const lastKnown = lastPriceRef.current.get(lotId);
      if (lastKnown != null && newPrice <= lastKnown) return;

      lastPriceRef.current.set(lotId, newPrice);

      onLotUpdateRef.current(lotId, {
        currentPrice: newPrice,
        winningBidderId:
          row.winning_bidder_id != null
            ? Number(row.winning_bidder_id)
            : null,
        status: String(row.status),
        pendingCloseAt:
          row.pending_close_at != null
            ? String(row.pending_close_at)
            : null,
      });
    }

    function subscribeChannel(ch: RealtimeChannel) {
      ch.on(
        REALTIME_LISTEN_TYPES.POSTGRES_CHANGES,
        {
          event: REALTIME_POSTGRES_CHANGES_LISTEN_EVENT.UPDATE,
          schema: "public",
          table: "lots",
        },
        handlePayload
      );

      ch.subscribe((status, err) => {
        console.log("[useLotRealtime] status:", status, "active:", active, "err:", err);
        if (!active) return;

        if (status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED) {
          setIsConnected(true);
          retryCountRef.current = 0;

          // If recovering from disconnection, refetch data
          if (wasDisconnectedRef.current) {
            wasDisconnectedRef.current = false;
            setIsDisconnectedLong(false);
            if (disconnectTimerRef.current) {
              clearTimeout(disconnectTimerRef.current);
              disconnectTimerRef.current = null;
            }
            if (retryTimerRef.current) {
              clearTimeout(retryTimerRef.current);
              retryTimerRef.current = null;
            }
            onReconnectRef.current?.();
          }
        } else if (
          status === REALTIME_SUBSCRIBE_STATES.CLOSED ||
          status === REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR
        ) {
          setIsConnected(false);
          wasDisconnectedRef.current = true;

          // Start 10-second timer for long disconnection indicator
          if (!disconnectTimerRef.current) {
            disconnectTimerRef.current = setTimeout(() => {
              setIsDisconnectedLong(true);
              disconnectTimerRef.current = null;
            }, 10_000);
          }

          // Tear down and recreate the channel to force a fresh subscription.
          // Without this, the channel can get stuck in an error state and never
          // re-emit SUBSCRIBED, leaving the banner visible permanently.
          if (!retryTimerRef.current) {
            const delay = Math.min(1000 * 2 ** retryCountRef.current, 30_000);
            retryCountRef.current += 1;
            retryTimerRef.current = setTimeout(async () => {
              retryTimerRef.current = null;
              if (!active) return;
              console.log("[useLotRealtime] Refreshing token before retry");
              await refreshRealtimeAuth();
              if (!active) return;
              console.log("[useLotRealtime] Retrying channel subscription");
              removeChannel(ch);
              channelRef.current = null;

              const freshChannel = client.channel("lots-realtime");
              subscribeChannel(freshChannel);
              channelRef.current = freshChannel;
            }, delay);
          }
        }
      });
    }

    const channel = client.channel("lots-realtime");
    subscribeChannel(channel);
    channelRef.current = channel;

    return () => {
      console.log("[useLotRealtime] Cleanup running");
      active = false;
      if (channelRef.current) {
        removeChannel(channelRef.current);
      }
      channelRef.current = null;
      lastPriceRef.current.clear();
      if (disconnectTimerRef.current) {
        clearTimeout(disconnectTimerRef.current);
        disconnectTimerRef.current = null;
      }
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [enabled]);

  return { isConnected, isDisconnectedLong };
}
