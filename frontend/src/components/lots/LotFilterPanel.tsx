"use client";

import { useCallback } from "react";
import { Input, Select, Button } from "@/components/ui";
import { LOT_LIFECYCLE_STATUS, LOT_CATEGORIES } from "@/lib/types";
import type { Lot } from "@/lib/types";
import { formatLotDisplayTitle } from "@/lib/utils/lotDisplay";
import { cn } from "@/lib/utils/cn";
import { filterPanel, filterClearLink } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";

export interface LotFiltersState {
  search: string;
  category: string;
  sex: string;
  status: string;
  location: string;
}

export const DEFAULT_LOT_FILTERS: LotFiltersState = {
  search: "",
  category: "",
  sex: "",
  status: "",
  location: "",
};

const SEX_OPTIONS = [
  { value: "", label: "All" },
  { value: "bull", label: "Bull" },
  { value: "female", label: "Female" },
  { value: "pair", label: "Pair" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: LOT_LIFECYCLE_STATUS.ACTIVE, label: "Active" },
  { value: LOT_LIFECYCLE_STATUS.CLOSED, label: "Closed" },
];

/** All fixed categories + "All" for browse filters. */
export function getCategoryFilterOptions(): { value: string; label: string }[] {
  return [
    { value: "", label: "All categories" },
    ...LOT_CATEGORIES.map((c) => ({ value: c, label: c })),
  ];
}

export interface LotFilterPanelProps {
  filters: LotFiltersState;
  onFiltersChange: (f: LotFiltersState) => void;
  categoryOptions: { value: string; label: string }[];
  locationOptions: { value: string; label: string }[];
  resultCount: number;
  totalCount: number;
  hideStatus?: boolean;
  className?: string;
}

export function LotFilterPanel({
  filters,
  onFiltersChange,
  categoryOptions,
  locationOptions,
  resultCount,
  totalCount,
  hideStatus = false,
  className,
}: LotFilterPanelProps) {
  const update = useCallback(
    (partial: Partial<LotFiltersState>) => {
      onFiltersChange({ ...filters, ...partial });
    },
    [filters, onFiltersChange]
  );

  const clearAll = useCallback(() => {
    onFiltersChange(DEFAULT_LOT_FILTERS);
  }, [onFiltersChange]);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "" ||
    filters.sex !== "" ||
    filters.status !== "" ||
    filters.location !== "";

  return (
    <aside
      className={cn(filterPanel, className)}
      aria-label="Filter lots"
    >
      <div className="flex items-center justify-between">
        <h2 className={typography.filterHeading}>
          Filter & search
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className={filterClearLink}
          >
            Clear all
          </button>
        )}
      </div>

      <Input
        label="Search lots"
        type="search"
        placeholder="Lot ID, category, location..."
        value={filters.search}
        onChange={(e) => update({ search: e.target.value })}
        aria-label="Search lots by lot number, category, or location"
      />

      <Select
        label="Category"
        options={categoryOptions}
        value={filters.category}
        onChange={(e) => update({ category: e.target.value })}
      />

      <Select
        label="Sex"
        options={SEX_OPTIONS}
        value={filters.sex}
        onChange={(e) => update({ sex: e.target.value })}
      />

      {!hideStatus && (
        <Select
          label="Status"
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={(e) => update({ status: e.target.value })}
        />
      )}

      <Select
        label="Location"
        options={locationOptions}
        value={filters.location}
        onChange={(e) => update({ location: e.target.value })}
      />

      <p className={typography.bodySm}>
        Showing {resultCount} of {totalCount} lot{totalCount !== 1 ? "s" : ""}
      </p>
    </aside>
  );
}

/** Apply filters and search to a list of lots. */
export function filterLots(
  lots: Lot[],
  filters: LotFiltersState
): Lot[] {
  return lots.filter((lot) => {
    const search = filters.search.trim().toLowerCase();
    if (search) {
      const text = [
        formatLotDisplayTitle(lot.id),
        `SC-${lot.id}`,
        String(lot.id),
        lot.title,
        lot.description,
        lot.category,
        lot.origin,
        lot.addressCity,
        lot.addressState,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!text.includes(search)) return false;
    }
    if (filters.category && lot.category !== filters.category) return false;
    if (filters.sex && lot.sex !== filters.sex) return false;
    if (filters.status && lot.status !== filters.status) return false;
    if (filters.location && (lot.addressCity ?? "").trim() !== filters.location)
      return false;
    return true;
  });
}

/** Build location options from `address_city` (city names); categories use fixed list via getCategoryFilterOptions. */
export function getFilterOptions(lots: Lot[]): {
  locationOptions: { value: string; label: string }[];
} {
  const safeLots = Array.isArray(lots) ? lots : [];
  const locations = Array.from(
    new Set(
      safeLots
        .map((l) => (l.addressCity ?? "").trim())
        .filter(Boolean)
    )
  ).sort();
  return {
    locationOptions: [
      { value: "", label: "All locations" },
      ...locations.map((loc) => ({ value: loc, label: loc })),
    ],
  };
}
