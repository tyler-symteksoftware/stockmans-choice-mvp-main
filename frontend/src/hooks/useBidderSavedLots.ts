"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getProfile, updateProfileSavedLotIds } from "@/lib/api/profiles";

/** Loads and updates `saved_lot_ids` on the bidder profile. */
export function useBidderSavedLots() {
  const { user, role } = useAuth();
  const [savedLotIds, setSavedLotIdsState] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (role !== "bidder" || !user?.id) {
      setSavedLotIdsState([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const p = await getProfile(user.id);
      const raw = p?.savedLotIds;
      const ids = Array.isArray(raw)
        ? raw.map((n) => Number(n)).filter((n) => Number.isFinite(n))
        : [];
      setSavedLotIdsState(ids);
    } catch {
      setSavedLotIdsState([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, role]);

  useEffect(() => {
    void load();
  }, [load]);

  const persist = useCallback(
    async (next: number[]) => {
      if (!user?.id || role !== "bidder") return;
      const unique = [...new Set(next)];
      setSavedLotIdsState(unique);
      try {
        await updateProfileSavedLotIds(user.id, unique);
      } catch {
        await load();
      }
    },
    [user?.id, role, load]
  );

  const toggleSaved = useCallback(
    async (lotId: number) => {
      const exists = savedLotIds.includes(lotId);
      const next = exists
        ? savedLotIds.filter((id) => id !== lotId)
        : [...savedLotIds, lotId];
      await persist(next);
    },
    [savedLotIds, persist]
  );

  const isSaved = useCallback(
    (lotId: number) => savedLotIds.includes(lotId),
    [savedLotIds]
  );

  return {
    savedLotIds,
    loading,
    isSaved,
    toggleSaved,
    refresh: load,
  };
}
