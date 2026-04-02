"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import {
  createLot,
  updateLot,
  getLotById,
} from "@/lib/api/lots";
import {
  getMediaForLot,
  uploadAndCreateMediaLink,
  deleteMediaLink,
} from "@/lib/api/media";
import {
  getBadgesForLot,
  assignBadgeToLot,
  removeBadgeFromLot,
} from "@/lib/api/badges";
import { lookupTerritoryByAddress } from "@/lib/api/mapbox";
import type { TerritoryLookupResult } from "@/lib/api/mapbox";
import { getTerritories } from "@/lib/api/territories";
import type { Territory } from "@/lib/types/territory";
import { getSellers } from "@/lib/api/sellers";
import type { Seller } from "@/lib/types/seller";
import {
  getAllVaccines,
  getVaccinesForLot,
  assignVaccineToLot,
  removeVaccineFromLot,
} from "@/lib/api/vaccines";
import type {
  Lot,
  LotPostCloseStatus,
  PostCloseStatus,
} from "@/lib/types/lot";
import type { Vaccine } from "@/lib/types";
import type { MediaLink } from "@/lib/types/media";


export type PendingUpload = {
  file: File;
  previewUrl: string;
  type: "photo" | "video" | "document";
};

/** Form state for lot create/edit. Aligned with LotFormFieldsValues for use with LotForm. */
export interface LotFormData {
  title: string;
  sellerId: number | null;
  category: string;
  headCount: number | null;
  age: string;
  sex: string;
  weight: string;
  pregnancyStatus: string;
  pregnancySire: string;
  description: string;
  buyNowPrice: number | null;
  territoryId: string;
  currentLocation: string;
  addressCity: string;
  addressState: string;
  addressQuery: string;
  postCloseStatus?: LotPostCloseStatus | PostCloseStatus | null;
}

/** Deep equality for form data (used for change detection). */
function formDataDeepEqual(a: LotFormData, b: LotFormData): boolean {
  if (a.title !== b.title) return false;
  if ((a.sellerId ?? null) !== (b.sellerId ?? null)) return false;
  if (a.description !== b.description) return false;
  if (a.category !== b.category) return false;
  const aHead = a.headCount ?? null;
  const bHead = b.headCount ?? null;
  if (aHead !== bHead) return false;
  if (a.age !== b.age) return false;
  if (a.sex !== b.sex) return false;
  if (a.weight !== b.weight) return false;
  if (a.pregnancyStatus !== b.pregnancyStatus) return false;
  if (a.pregnancySire !== b.pregnancySire) return false;
  const aBuy = a.buyNowPrice ?? null;
  const bBuy = b.buyNowPrice ?? null;
  if (aBuy !== bBuy) return false;
  if ((a.territoryId ?? "") !== (b.territoryId ?? "")) return false;
  if ((a.currentLocation ?? "") !== (b.currentLocation ?? "")) return false;
  if ((a.addressCity ?? "") !== (b.addressCity ?? "")) return false;
  if ((a.addressState ?? "") !== (b.addressState ?? "")) return false;
  if ((a.addressQuery ?? "") !== (b.addressQuery ?? "")) return false;
  const aPost = a.postCloseStatus ?? null;
  const bPost = b.postCloseStatus ?? null;
  return aPost === bPost;
}

function defaultFormData(): LotFormData {
  return {
    title: "",
    sellerId: null,
    category: "",
    headCount: null,
    age: "",
    sex: "",
    weight: "",
    pregnancyStatus: "",
    pregnancySire: "",
    description: "",
    buyNowPrice: null,
    territoryId: "",
    currentLocation: "",
    addressCity: "",
    addressState: "",
    addressQuery: "",
    postCloseStatus: null,
  };
}

function lotToFormData(lot: Lot): LotFormData {
  const location = lot.currentLocation ?? "";
  return {
    title: lot.title ?? "",
    sellerId: lot.sellerId ?? null,
    category: lot.category ?? "",
    headCount: lot.headCount ?? null,
    age: lot.age ?? "",
    sex: lot.sex ?? "",
    weight: lot.netWeightLbs != null ? String(lot.netWeightLbs) : "",
    pregnancyStatus: lot.pregnancyStatus ?? "",
    pregnancySire: lot.pregnancySire ?? "",
    description: lot.description ?? "",
    buyNowPrice: lot.buyNowPrice ?? null,
    territoryId: lot.territoryId != null ? String(lot.territoryId) : "",
    currentLocation: location,
    addressCity: lot.addressCity ?? "",
    addressState: lot.addressState ?? "",
    addressQuery: location,
    postCloseStatus: lot.postCloseStatus ?? null,
  };
}

function formDataToCreatePayload(
  data: LotFormData,
  status: "draft" | "active"
): Partial<Omit<Lot, "id" | "createdAt" | "updatedAt">> {
  const netWeight = data.weight.trim()
    ? parseFloat(data.weight.replace(/[^0-9.]/g, ""))
    : null;
  const payload: Partial<Omit<Lot, "id" | "createdAt" | "updatedAt">> = {
    title: data.title.trim(),
    sellerId: data.sellerId,
    description: data.description.trim(),
    category: data.category.trim() || null,
    headCount: data.headCount ?? null,
    age: data.age.trim() || null,
    sex: (data.sex.trim() || null) as Lot["sex"],
    netWeightLbs: Number.isNaN(netWeight) ? null : netWeight,
    pregnancyStatus: data.pregnancyStatus.trim() || null,
    pregnancySire: data.pregnancySire.trim() || null,
    buyNowPrice: data.buyNowPrice ?? 0,
    territoryId: data.territoryId?.trim() ? Number(data.territoryId.trim()) : null,
    currentLocation: data.currentLocation?.trim() || null,
    addressCity: data.addressCity?.trim() || null,
    addressState: data.addressState?.trim() || null,
    status,
    currentPrice: 0,
  };
  return payload;
}

function formDataToUpdatePayload(
  data: LotFormData
): Partial<Omit<Lot, "id" | "createdAt" | "updatedAt">> {
  const netWeight = data.weight.trim()
    ? parseFloat(data.weight.replace(/[^0-9.]/g, ""))
    : null;
  return {
    title: data.title.trim(),
    sellerId: data.sellerId,
    description: data.description.trim(),
    category: data.category.trim() || null,
    headCount: data.headCount ?? null,
    age: data.age.trim() || null,
    sex: (data.sex.trim() || null) as Lot["sex"],
    netWeightLbs: Number.isNaN(netWeight) ? null : netWeight,
    pregnancyStatus: data.pregnancyStatus.trim() || null,
    pregnancySire: data.pregnancySire.trim() || null,
    buyNowPrice: data.buyNowPrice ?? 0,
    territoryId: data.territoryId?.trim() ? Number(data.territoryId.trim()) : null,
    currentLocation: data.currentLocation?.trim() || null,
    addressCity: data.addressCity?.trim() || null,
    addressState: data.addressState?.trim() || null,
    postCloseStatus: data.postCloseStatus ?? null,
  };
}

export type UseLotFormCreate = {
  mode: "create";
};

export type UseLotFormEdit = {
  mode: "edit";
  lotId: number;
  /** When null (e.g. still loading), form uses defaults until lot is set. */
  initialLot: Lot | null;
};

export type UseLotFormOptions = UseLotFormCreate | UseLotFormEdit;

export function useLotForm(options: UseLotFormOptions) {
  const isEdit = options.mode === "edit";
  const lotId = isEdit ? options.lotId : null;

  const [lotData, setLotData] = useState<LotFormData>(() =>
    isEdit && options.mode === "edit" && options.initialLot
      ? lotToFormData(options.initialLot)
      : defaultFormData()
  );

  /** Snapshot of form data when lot was loaded (edit mode). Used for change detection. */
  const [originalLotData, setOriginalLotData] = useState<LotFormData | null>(
    () =>
      isEdit && options.mode === "edit" && options.initialLot
        ? lotToFormData(options.initialLot)
        : null
  );

  const [territoryLookupResult, setTerritoryLookupResult] =
    useState<TerritoryLookupResult | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Sync form data and original snapshot when initialLot loads or updates (edit mode)
  const initialLot = isEdit && options.mode === "edit" ? options.initialLot : null;
  useEffect(() => {
    if (initialLot) {
      const data = lotToFormData(initialLot);
      setLotData(data);
      setOriginalLotData(data);
    }
  }, [initialLot]);

  // When editing, prefill address and run lookup so territory/manager info is shown
  const hasRunInitialLookup = useRef(false);
  useEffect(() => {
    if (!isEdit || !initialLot?.currentLocation?.trim() || hasRunInitialLookup.current) return;
    hasRunInitialLookup.current = true;
    setLookupError(null);
    setLookupLoading(true);
    lookupTerritoryByAddress(initialLot.currentLocation)
      .then((result) => {
        setTerritoryLookupResult(result);
        setLotData((prev) => ({
          ...prev,
          currentLocation: result.resolvedAddress,
          addressCity: result.city ?? "",
          addressState: result.stateCode ?? "",
          addressQuery: result.resolvedAddress,
        }));
        // territoryId already set from initialLot in lotToFormData
      })
      .catch((err) => {
        setLookupError(err instanceof Error ? err.message : "Address lookup failed");
      })
      .finally(() => {
        setLookupLoading(false);
      });
  }, [isEdit, initialLot?.currentLocation]);

  const runAddressLookup = useCallback(async () => {
    const query = lotData.addressQuery?.trim() ?? "";
    if (!query) {
      setLookupError("Enter an address to look up.");
      return;
    }
    setLookupError(null);
    setLookupLoading(true);
    setTerritoryLookupResult(null);
    try {
      const result = await lookupTerritoryByAddress(query);
      setTerritoryLookupResult(result);
      setLotData((prev) => ({
        ...prev,
        currentLocation: result.resolvedAddress,
        addressCity: result.city ?? "",
        addressState: result.stateCode ?? "",
        addressQuery: result.resolvedAddress,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Address lookup failed";
      setLookupError(message);
    } finally {
      setLookupLoading(false);
    }
  }, [lotData.addressQuery]);

  /** Run address lookup if needed and return effective currentLocation for payload. Call before submit. */
  const ensureAddressLookup = useCallback(async (): Promise<{
    currentLocation: string;
    addressCity: string;
    addressState: string;
  }> => {
    // If we already have a resolved address, use it
    if (territoryLookupResult) {
      return {
        currentLocation: lotData.currentLocation?.trim() ?? territoryLookupResult.resolvedAddress,
        addressCity: lotData.addressCity?.trim() ?? "",
        addressState: lotData.addressState?.trim() ?? "",
      };
    }
    // If there's an address query but no lookup result yet, run lookup
    const query = lotData.addressQuery?.trim() ?? "";
    if (!query) {
      // No address entered — use whatever currentLocation is set (may be empty)
      return { currentLocation: lotData.currentLocation?.trim() ?? "", addressCity: lotData.addressCity?.trim() ?? "", addressState: lotData.addressState?.trim() ?? "" };
    }
    setLookupError(null);
    setLookupLoading(true);
    try {
      const result = await lookupTerritoryByAddress(query);
      setTerritoryLookupResult(result);
      setLotData((prev) => ({
        ...prev,
        currentLocation: result.resolvedAddress,
        addressCity: result.city ?? "",
        addressState: result.stateCode ?? "",
        addressQuery: result.resolvedAddress,
      }));
      setLookupLoading(false);
      return { currentLocation: result.resolvedAddress, addressCity: result.city ?? "", addressState: result.stateCode ?? "" };
    } catch (err) {
      setLookupLoading(false);
      const message = err instanceof Error ? err.message : "Address lookup failed";
      setLookupError(message);
      throw err;
    }
  }, [territoryLookupResult, lotData.currentLocation, lotData.addressQuery]);

  // Badge state
  const [selectedBadgeIds, setSelectedBadgeIds] = useState<number[]>([]);
  const [initialBadgeIds, setInitialBadgeIds] = useState<number[]>([]);

  // Load badges in edit mode
  useEffect(() => {
    if (!isEdit || lotId == null) return;
    getBadgesForLot(lotId)
      .then((badges) => {
        const ids = badges.map((b) => b.id);
        setSelectedBadgeIds(ids);
        setInitialBadgeIds(ids);
      })
      .catch(() => {
        setSelectedBadgeIds([]);
        setInitialBadgeIds([]);
      });
  }, [isEdit, lotId]);

  const toggleBadge = useCallback((badgeId: number) => {
    setSelectedBadgeIds((prev) =>
      prev.includes(badgeId)
        ? prev.filter((id) => id !== badgeId)
        : [...prev, badgeId]
    );
  }, []);

  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [existingMedia, setExistingMedia] = useState<MediaLink[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<MediaLink[]>([]);

  // --- Vaccine toggle state ---
  const [allVaccines, setAllVaccines] = useState<Vaccine[]>([]);
  const [toggledVaccineIds, setToggledVaccineIds] = useState<Set<string>>(new Set());
  const [originalVaccineIds, setOriginalVaccineIds] = useState<Set<string>>(new Set());

  // Fetch all territories on mount (for Territory Manager dropdown)
  const [territories, setTerritories] = useState<Territory[]>([]);
  useEffect(() => {
    getTerritories()
      .then(setTerritories)
      .catch(() => setTerritories([]));
  }, []);

  // Fetch all sellers on mount (for Seller dropdown)
  const [sellers, setSellers] = useState<Seller[]>([]);
  useEffect(() => {
    getSellers()
      .then(setSellers)
      .catch(() => setSellers([]));
  }, []);

  // Fetch all vaccines on mount
  useEffect(() => {
    getAllVaccines()
      .then(setAllVaccines)
      .catch(() => setAllVaccines([]));
  }, []);

  // Fetch lot's assigned vaccines in edit mode
  useEffect(() => {
    if (!isEdit || lotId == null) return;
    getVaccinesForLot(lotId)
      .then((vaccines) => {
        const ids = new Set(vaccines.map((v) => v.id));
        setToggledVaccineIds(ids);
        setOriginalVaccineIds(ids);
      })
      .catch(() => {
        setToggledVaccineIds(new Set());
        setOriginalVaccineIds(new Set());
      });
  }, [isEdit, lotId]);

  const toggleVaccine = useCallback((vaccineId: string) => {
    setToggledVaccineIds((prev) => {
      const next = new Set(prev);
      if (next.has(vaccineId)) {
        next.delete(vaccineId);
      } else {
        next.add(vaccineId);
      }
      return next;
    });
  }, []);

  const [isCreatingLot, setIsCreatingLot] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isDeletingMedia, setIsDeletingMedia] = useState(false);
  const [isSavingChanges, setIsSavingChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrlsRef = useRef<Set<string>>(new Set());

  const isSubmitting =
    isCreatingLot || isUploadingMedia || isDeletingMedia || isSavingChanges;

  /** True when form fields, media, badges, or vaccines differ from original (edit mode only). */
  const hasChanges = useMemo(() => {
    if (!isEdit || originalLotData === null) return false;
    const formChanged = !formDataDeepEqual(lotData, originalLotData);
    const mediaChanged =
      pendingUploads.length > 0 || pendingDeletes.length > 0;
    const badgesChanged =
      selectedBadgeIds.length !== initialBadgeIds.length ||
      selectedBadgeIds.some((id) => !initialBadgeIds.includes(id));
    const vaccinesChanged =
      toggledVaccineIds.size !== originalVaccineIds.size ||
      [...toggledVaccineIds].some((id) => !originalVaccineIds.has(id));
    return formChanged || mediaChanged || badgesChanged || vaccinesChanged;
  }, [
    isEdit,
    originalLotData,
    lotData,
    pendingUploads.length,
    pendingDeletes.length,
    selectedBadgeIds,
    initialBadgeIds,
    toggledVaccineIds,
    originalVaccineIds,
  ]);

  // Load existing media in edit mode
  useEffect(() => {
    if (!isEdit || lotId == null) return;
    getMediaForLot(lotId)
      .then(setExistingMedia)
      .catch(() => setExistingMedia([]));
  }, [isEdit, lotId]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      previewUrlsRef.current.clear();
    };
  }, []);

  const setFormField = useCallback(<K extends keyof LotFormData>(
    field: K,
    value: LotFormData[K]
  ) => {
    setLotData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const addPendingFiles = useCallback(
    (files: File[], type: PendingUpload["type"]) => {
      const newItems: PendingUpload[] = files.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        previewUrlsRef.current.add(previewUrl);
        return { file, previewUrl, type };
      });
      setPendingUploads((prev) => [...prev, ...newItems]);
    },
    []
  );

  const removePendingUpload = useCallback((index: number) => {
    setPendingUploads((prev) => {
      const next = [...prev];
      const item = next[index];
      if (item) {
        try {
          URL.revokeObjectURL(item.previewUrl);
        } catch {
          // ignore
        }
        previewUrlsRef.current.delete(item.previewUrl);
        next.splice(index, 1);
      }
      return next;
    });
  }, []);

  const markMediaForDeletion = useCallback((media: MediaLink) => {
    setPendingDeletes((prev) =>
      prev.some((m) => m.id === media.id) ? prev : [...prev, media]
    );
  }, []);

  const unmarkMediaForDeletion = useCallback((media: MediaLink) => {
    setPendingDeletes((prev) => prev.filter((m) => m.id !== media.id));
  }, []);

  const clearMediaState = useCallback(() => {
    setPendingUploads((prev) => {
      prev.forEach((p) => {
        try {
          URL.revokeObjectURL(p.previewUrl);
        } catch {
          // ignore
        }
        previewUrlsRef.current.delete(p.previewUrl);
      });
      return [];
    });
    setPendingDeletes([]);
  }, []);

  const submitCreate = useCallback(
    async (status: "draft" | "active") => {
      setError(null);
      setIsCreatingLot(true);
      try {
        const addressData = await ensureAddressLookup();
        const payload = formDataToCreatePayload({ ...lotData, ...addressData }, status);
        const newLot = await createLot(payload);
        const newLotId = newLot.id;

        // Assign selected badges to the new lot
        for (const badgeId of selectedBadgeIds) {
          await assignBadgeToLot(newLotId, badgeId);
        }

        // Assign toggled vaccines to the new lot
        for (const vaccineId of toggledVaccineIds) {
          await assignVaccineToLot(newLotId, vaccineId);
        }

        if (pendingUploads.length === 0) {
          clearMediaState();
          return newLotId;
        }

        setIsCreatingLot(false);
        setIsUploadingMedia(true);
        setError(null);

        const uploadedMedia: MediaLink[] = [];
        for (let i = 0; i < pendingUploads.length; i++) {
          const item = pendingUploads[i];
          try {
            const link = await uploadAndCreateMediaLink(
              newLotId,
              item.file,
              item.type
            );
            uploadedMedia.push(link);
          } catch (err) {
            const msg =
              (err as { response?: { data?: { message?: string } } })?.response
                ?.data?.message ?? "Upload failed";
            setError(`Media upload failed: ${msg}. You can retry saving.`);
            setIsUploadingMedia(false);
            throw err;
          }
        }

        try {
          await updateLot(newLotId, { mediaLinks: uploadedMedia } as Partial<Lot>);
        } catch {
          // Backend may not support mediaLinks on update; links already created
        }

        clearMediaState();
        setIsUploadingMedia(false);
        return newLotId;
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ?? "Failed to create lot";
        setError(typeof msg === "string" ? msg : "Failed to create lot");
        throw err;
      } finally {
        setIsCreatingLot(false);
      }
    },
    [lotData, pendingUploads, selectedBadgeIds, clearMediaState, ensureAddressLookup, toggledVaccineIds]
  );

  const submitEdit = useCallback(async () => {
    if (!isEdit || lotId == null) return;
    setError(null);

    // 1. Delete removed media
    if (pendingDeletes.length > 0) {
      setIsDeletingMedia(true);
      try {
        for (const media of pendingDeletes) {
          await deleteMediaLink(media.id, media.url);
        }
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ?? "Failed to delete media";
        setError(`Delete failed: ${msg}`);
        setIsDeletingMedia(false);
        throw err;
      }
      setIsDeletingMedia(false);
      setPendingDeletes([]);
      setExistingMedia((prev) =>
        prev.filter((m) => !pendingDeletes.some((d) => d.id === m.id))
      );
    }

    // 2. Upload new media
    if (pendingUploads.length > 0) {
      setIsUploadingMedia(true);
      try {
        for (const item of pendingUploads) {
          await uploadAndCreateMediaLink(lotId, item.file, item.type);
        }
        clearMediaState();
        const freshMedia = await getMediaForLot(lotId);
        setExistingMedia(freshMedia);
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ?? "Upload failed";
        setError(`Upload failed: ${msg}`);
        throw err;
      } finally {
        setIsUploadingMedia(false);
      }
    }

    // 3. Update lot (ensure address lookup so currentLocation/territoryId are set)
    setIsSavingChanges(true);
    try {
      const addressData = await ensureAddressLookup();
      const payload = formDataToUpdatePayload({ ...lotData, ...addressData });
      await updateLot(lotId, payload);

      // 4. Sync badges (diff-based)
      const added = selectedBadgeIds.filter((id) => !initialBadgeIds.includes(id));
      const removed = initialBadgeIds.filter((id) => !selectedBadgeIds.includes(id));
      for (const badgeId of removed) {
        await removeBadgeFromLot(lotId, badgeId);
      }
      for (const badgeId of added) {
        await assignBadgeToLot(lotId, badgeId);
      }
      setInitialBadgeIds([...selectedBadgeIds]);

      // 5. Sync vaccine associations (diff original vs current)
      const toAssign = [...toggledVaccineIds].filter((id) => !originalVaccineIds.has(id));
      const toRemove = [...originalVaccineIds].filter((id) => !toggledVaccineIds.has(id));
      for (const vaccineId of toAssign) {
        await assignVaccineToLot(lotId, vaccineId);
      }
      for (const vaccineId of toRemove) {
        await removeVaccineFromLot(lotId, vaccineId);
      }
      setOriginalVaccineIds(new Set(toggledVaccineIds));
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to save changes";
      setError(msg);
      throw err;
    } finally {
      setIsSavingChanges(false);
    }
  }, [
    isEdit,
    lotId,
    lotData,
    pendingDeletes,
    pendingUploads,
    selectedBadgeIds,
    initialBadgeIds,
    clearMediaState,
    ensureAddressLookup,
    toggledVaccineIds,
    originalVaccineIds,
  ]);

  const addressLookup = useMemo(
    () => ({
      territoryLookupResult,
      lookupLoading,
      lookupError,
      onLookup: runAddressLookup,
    }),
    [territoryLookupResult, lookupLoading, lookupError, runAddressLookup]
  );

  return {
    lotData,
    originalLotData: originalLotData ?? undefined,
    setFormField,
    addressLookup,
    pendingUploads,
    existingMedia,
    pendingDeletes,
    addPendingFiles,
    removePendingUpload,
    markMediaForDeletion,
    unmarkMediaForDeletion,
    selectedBadgeIds,
    toggleBadge,
    submitCreate,
    submitEdit,
    hasChanges,
    isSubmitting,
    isCreatingLot,
    isUploadingMedia,
    isDeletingMedia,
    isSavingChanges,
    error,
    setError,
    isEdit,
    lotId,
    allVaccines,
    toggledVaccineIds,
    toggleVaccine,
    territories,
    sellers,
  };
}
