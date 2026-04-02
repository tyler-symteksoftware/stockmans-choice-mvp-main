"use client";

import type { LotPostCloseStatus, PostCloseStatus } from "@/lib/types";
import { LOT_POST_CLOSE_STATUS, LOT_CATEGORIES } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input, Select, CurrencyInput } from "@/components/ui";
import { cn } from "@/lib/utils/cn";
import type { TerritoryLookupResult } from "@/lib/api/mapbox";
import type { Vaccine } from "@/lib/types";
import type { Territory } from "@/lib/types/territory";
import type { Seller } from "@/lib/types/seller";
import { AddressLookup } from "./AddressLookup";
import { BadgeToggleGrid } from "./BadgeToggleGrid";
import type { Badge } from "@/lib/types";

export interface LotFormFieldsValues {
  title: string;
  sellerId: number | null;
  category: string;
  /** Number of head; digits only in UI, null if unset. */
  headCount: number | null;
  age: string;
  sex: string;
  weight: string;
  pregnancyStatus: string;
  pregnancySire: string;
  description: string;
  buyNowPrice: number | null;
  addressQuery: string;
  territoryId?: string;
  postCloseStatus?: LotPostCloseStatus | PostCloseStatus | null;
}

export interface LotFormFieldsErrors {
  title?: string;
  sellerId?: string;
  category?: string;
  headCount?: string;
  age?: string;
  weight?: string;
  description?: string;
  buyNowPrice?: string;
  addressLookup?: string;
  territoryId?: string;
  currentLocation?: string;
}

export interface AddressLookupFormState {
  territoryLookupResult: TerritoryLookupResult | null;
  lookupLoading: boolean;
  lookupError: string | null;
}

export interface LotFormFieldsProps {
  values: LotFormFieldsValues;
  errors: LotFormFieldsErrors;
  onChange: <K extends keyof LotFormFieldsValues>(
    field: K,
    value: LotFormFieldsValues[K]
  ) => void;
  /** Address lookup state and actions (from useLotForm or parent). */
  addressLookup: AddressLookupFormState & {
    onLookup: () => Promise<void>;
  };
  /** All available sellers for the Seller dropdown. */
  sellers?: Seller[];
  /** All available territories for the Territory Manager dropdown. */
  territories?: Territory[];
  /** All available badges for the toggle grid. */
  allBadges?: Badge[];
  /** Currently selected badge IDs. */
  selectedBadgeIds?: number[];
  /** Callback when a badge is toggled. */
  onBadgeToggle?: (badgeId: number) => void;
  /** When true, core fields are disabled (edit mode, status closed). */
  coreFieldsDisabled?: boolean;
  /** Show post-close status section (edit mode + lot is closed). */
  showPostCloseStatus?: boolean;
  /** Available vaccines for toggle selection. */
  allVaccines?: Vaccine[];
  /** Set of currently toggled vaccine IDs. */
  toggledVaccineIds?: Set<string>;
  /** Callback when a vaccine toggle is clicked. */
  onToggleVaccine?: (vaccineId: string) => void;
}

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Select category…" },
  ...LOT_CATEGORIES.map((c) => ({ value: c, label: c })),
];

const SEX_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Select sex…" },
  { value: "bull", label: "Bull" },
  { value: "cow", label: "Cow" },
  { value: "heifer", label: "Heifer" },
  { value: "steer", label: "Steer" },
  { value: "calf", label: "Calf" },
  { value: "mixed", label: "Mixed" },
];

const POST_CLOSE_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "—" },
  { value: LOT_POST_CLOSE_STATUS.FUNDS_RECEIVED, label: "Funds Received" },
  { value: LOT_POST_CLOSE_STATUS.LIVESTOCK_RELEASED, label: "Livestock Released" },
  { value: LOT_POST_CLOSE_STATUS.LIVESTOCK_TRANSFERRED, label: "Livestock Transferred" },
  { value: LOT_POST_CLOSE_STATUS.SELLER_PAID, label: "Seller Paid" },
  { value: LOT_POST_CLOSE_STATUS.COMMISSION_PAID, label: "Commission Paid" },
];

export function LotFormFields({
  values,
  errors,
  onChange,
  addressLookup,
  sellers = [],
  territories = [],
  allBadges,
  selectedBadgeIds,
  onBadgeToggle,
  coreFieldsDisabled = false,
  showPostCloseStatus = false,
  allVaccines = [],
  toggledVaccineIds = new Set(),
  onToggleVaccine,
}: LotFormFieldsProps) {
  const sellerOptions: { value: string; label: string }[] = [
    { value: "", label: "Select Seller…" },
    ...sellers.map((s) => ({
      value: String(s.id),
      label: s.name,
    })),
  ];

  const territoryOptions: { value: string; label: string }[] = [
    { value: "", label: "Select Territory Manager…" },
    ...territories.map((t) => ({
      value: String(t.id),
      label: t.managerName ? `${t.managerName} (${t.name})` : t.name,
    })),
  ];

  function handleHeadCountChange(raw: string) {
    const digitsOnly = raw.replace(/\D/g, "");
    if (digitsOnly === "") {
      onChange("headCount", null);
      return;
    }
    const n = parseInt(digitsOnly, 10);
    if (!Number.isFinite(n)) {
      onChange("headCount", null);
      return;
    }
    onChange("headCount", n);
  }

  return (
    <div className="space-y-6">
      {/* 1. Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Title *"
            value={values.title}
            onChange={(e) => onChange("title", e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. Premium Angus Heifers"
            error={errors.title}
            required
          />
          <Select
            label="Seller *"
            options={sellerOptions}
            value={values.sellerId === null ? "" : String(values.sellerId)}
            onChange={(e) =>
              onChange("sellerId", e.target.value ? Number(e.target.value) : null)
            }
            disabled={coreFieldsDisabled}
            error={errors.sellerId}
            required
          />
          {sellers.length === 0 && (
            <p className="text-sm text-amber-600">
              No sellers available. Please add sellers first.
            </p>
          )}
          <Select
            label="Category *"
            options={CATEGORY_OPTIONS}
            value={values.category}
            onChange={(e) => onChange("category", e.target.value)}
            disabled={coreFieldsDisabled}
            error={errors.category}
            required
          />
          <Input
            label="# of Head *"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={values.headCount === null ? "" : String(values.headCount)}
            onChange={(e) => handleHeadCountChange(e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. 50"
            error={errors.headCount}
            required
          />
          <Input
            label="Age *"
            value={values.age}
            onChange={(e) => onChange("age", e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. Coming 2s, Yearlings"
            error={errors.age}
            required
          />
        </CardContent>
      </Card>

      {/* 2. Location & Territory Manager */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Location &amp; Territory</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AddressLookup
            addressQuery={values.addressQuery}
            onAddressQueryChange={(v) => onChange("addressQuery", v)}
            onLookup={addressLookup.onLookup}
            territoryLookupResult={addressLookup.territoryLookupResult}
            lookupLoading={addressLookup.lookupLoading}
            lookupError={addressLookup.lookupError}
            error={errors.addressLookup || errors.currentLocation}
            disabled={coreFieldsDisabled}
          />
          <Select
            label="Territory Manager *"
            options={territoryOptions}
            value={values.territoryId ?? ""}
            onChange={(e) => onChange("territoryId", e.target.value)}
            disabled={coreFieldsDisabled}
            error={errors.territoryId}
            required
          />
          {territories.length === 0 && (
            <p className="text-sm text-amber-600">
              No territory managers available. Please add territories first.
            </p>
          )}
        </CardContent>
      </Card>

      {/* 3. Pricing */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <CurrencyInput
            label={coreFieldsDisabled ? "Asking Price ($)" : "Asking Price ($) *"}
            value={values.buyNowPrice}
            onChange={(v) => onChange("buyNowPrice", v)}
            disabled={coreFieldsDisabled}
            placeholder={coreFieldsDisabled ? "—" : "e.g. 5,000"}
            error={errors.buyNowPrice}
            required={!coreFieldsDisabled}
          />
        </CardContent>
      </Card>

      {/* 4. Livestock Details (optional) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Livestock Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select
            label="Sex"
            options={SEX_OPTIONS}
            value={values.sex}
            onChange={(e) => onChange("sex", e.target.value)}
            disabled={coreFieldsDisabled}
          />
          <Input
            label="Weight"
            value={values.weight}
            onChange={(e) => onChange("weight", e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. 1,250 lbs"
            error={errors.weight}
          />
          <Input
            label="Pregnancy Status"
            value={values.pregnancyStatus}
            onChange={(e) => onChange("pregnancyStatus", e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. Bred, Open, Exposed"
          />
          <Input
            label="Pregnancy Sire"
            value={values.pregnancySire}
            onChange={(e) => onChange("pregnancySire", e.target.value)}
            disabled={coreFieldsDisabled}
            placeholder="e.g. Registered Angus Bull"
          />
        </CardContent>
      </Card>

      {/* 5. Description (optional) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Description</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <textarea
              value={values.description}
              onChange={(e) => onChange("description", e.target.value)}
              disabled={coreFieldsDisabled}
              placeholder="Describe the lot (optional)"
              rows={4}
              className={cn(
                "block w-full rounded-none border bg-white px-3 py-2 text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-50 border-[var(--border)]",
                errors.description && "border-red-500 focus:ring-red-500"
              )}
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 6. Badges */}
      {allBadges && allBadges.length > 0 && onBadgeToggle && (
        <Card>
          <CardHeader>
            <CardTitle className="text-[var(--ink)]">Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <BadgeToggleGrid
              allBadges={allBadges}
              selectedBadgeIds={selectedBadgeIds ?? []}
              onToggle={onBadgeToggle}
              disabled={coreFieldsDisabled}
            />
          </CardContent>
        </Card>
      )}

      {/* 7. Vaccines */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--ink)]">Vaccines</CardTitle>
        </CardHeader>
        <CardContent>
          {allVaccines.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No vaccines available. Add vaccines from the Vaccines management page.
            </p>
          ) : (
            <div className="space-y-2">
              {allVaccines.map((vaccine) => (
                <label
                  key={vaccine.id}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <button
                    type="button"
                    role="switch"
                    aria-checked={toggledVaccineIds.has(vaccine.id)}
                    disabled={coreFieldsDisabled}
                    onClick={() => onToggleVaccine?.(vaccine.id)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 rounded-none border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-offset-2 disabled:opacity-50",
                      toggledVaccineIds.has(vaccine.id)
                        ? "bg-[var(--primary)]"
                        : "bg-gray-200"
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none inline-block h-5 w-5 rounded-none bg-white shadow transform transition-transform",
                        toggledVaccineIds.has(vaccine.id)
                          ? "translate-x-5"
                          : "translate-x-0"
                      )}
                    />
                  </button>
                  <span className="text-sm text-[var(--ink)]">
                    {vaccine.name}
                  </span>
                </label>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 8. Post-Close Status (edit + closed only) */}
      {showPostCloseStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="text-[var(--ink)]">Post-Close Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              label="Post-close status"
              options={POST_CLOSE_OPTIONS}
              value={values.postCloseStatus ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                onChange(
                  "postCloseStatus",
                  v ? (v as LotPostCloseStatus) : null
                );
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
