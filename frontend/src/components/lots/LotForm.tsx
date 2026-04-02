"use client";

import { useState, useCallback, useMemo } from "react";
import type { Lot, LotPostCloseStatus, Badge, Vaccine, Seller } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS, isLotCategory } from "@/lib/types";
import type { Territory } from "@/lib/types/territory";
import { Button } from "@/components/ui";
import { ActiveLotWarning } from "./ActiveLotWarning";
import { LotFormFields } from "./LotFormFields";
import type {
  LotFormFieldsValues,
  LotFormFieldsErrors,
  AddressLookupFormState,
} from "./LotFormFields";
import { cn } from "@/lib/utils/cn";
import { border } from "@/styles/tokens";

export interface LotFormProps {
  mode: "create" | "edit";
  initialData?: Lot;
  /** Controlled form values (e.g. from useLotForm). When provided with onChange, form is controlled. */
  value?: LotFormFieldsValues;
  /** Controlled form change handler (e.g. setFormField from useLotForm). */
  onChange?: <K extends keyof LotFormFieldsValues>(
    field: K,
    value: LotFormFieldsValues[K]
  ) => void;
  /** Address lookup state and onLookup (from useLotForm.addressLookup). Required when form is controlled. */
  addressLookup?: AddressLookupFormState & { onLookup: () => Promise<void> };
  /** All available sellers for Seller dropdown. */
  sellers?: Seller[];
  /** All available territories for Territory Manager dropdown. */
  territories?: Territory[];
  onSubmit?: (values: LotFormFieldsValues) => void;
  /** When false, form does not render post-close section (e.g. page uses PostCloseStatusSection). */
  showPostCloseInForm?: boolean;
  /** Optional form id so external submit buttons can use form="...". */
  formId?: string;
  /** All available badges for the toggle grid. */
  allBadges?: Badge[];
  /** Currently selected badge IDs. */
  selectedBadgeIds?: number[];
  /** Callback when a badge is toggled. */
  onBadgeToggle?: (badgeId: number) => void;
  /** When true, form does not render its footer (page supplies action bar). */
  hideFooter?: boolean;
  /** Called when submit starts (true) or ends (false) so page can show loading on external Save button. */
  onSubmittingChange?: (loading: boolean) => void;
  /** When provided (create mode), "Save as draft" button can submit with action=draft and this is called. */
  onSubmitDraft?: (values: LotFormFieldsValues) => void;
  className?: string;
  /** Available vaccines for toggle selection. */
  allVaccines?: Vaccine[];
  /** Set of currently toggled vaccine IDs. */
  toggledVaccineIds?: Set<string>;
  /** Callback when a vaccine toggle is clicked. */
  onToggleVaccine?: (vaccineId: string) => void;
}

const DEFAULT_VALUES: LotFormFieldsValues = {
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
  addressQuery: "",
  postCloseStatus: null,
};

function lotToFormValues(lot: Lot): LotFormFieldsValues {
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
    addressQuery: lot.currentLocation ?? "",
    territoryId: lot.territoryId != null ? String(lot.territoryId) : "",
    postCloseStatus: lot.postCloseStatus ?? null,
  };
}

/** Strict validation for create mode — blocks submission. */
function validateCreate(values: LotFormFieldsValues): LotFormFieldsErrors {
  const errors: LotFormFieldsErrors = {};
  if (!values.title.trim()) errors.title = "Title is required.";
  if (values.sellerId === null) errors.sellerId = "Please select a seller.";
  if (!values.category.trim() || !isLotCategory(values.category)) {
    errors.category = "Please select a category.";
  }
  if (values.headCount === null || values.headCount < 1) {
    errors.headCount = "# of Head is required (at least 1).";
  }
  if (!values.age.trim()) errors.age = "Age is required.";
  if (!values.addressQuery.trim()) errors.currentLocation = "Location is required. Enter an address.";
  if (!values.territoryId?.trim()) errors.territoryId = "Please select a Territory Manager.";
  // Optional field validation (non-blocking if empty)
  if (values.weight.trim()) {
    const w = parseFloat(values.weight.replace(/[^0-9.]/g, ""));
    if (!Number.isNaN(w) && w <= 0) errors.weight = "Weight must be positive.";
  }
  if (values.buyNowPrice == null) {
    errors.buyNowPrice = "Asking price is required.";
  } else if (values.buyNowPrice < 0) {
    errors.buyNowPrice = "Asking price must be 0 or greater.";
  }
  return errors;
}

/** Soft validation for edit mode — returns warnings (missing recommended fields), never blocks. */
function getEditWarnings(
  values: LotFormFieldsValues,
  coreFieldsDisabled: boolean
): string[] {
  const missing: string[] = [];
  if (!values.title.trim()) missing.push("Title");
  if (values.sellerId === null) missing.push("Seller");
  if (values.headCount === null) missing.push("# of Head");
  if (!values.age.trim()) missing.push("Age");
  if (!values.addressQuery.trim()) missing.push("Location");
  if (!values.territoryId?.trim()) missing.push("Territory Manager");
  if (!coreFieldsDisabled && values.buyNowPrice == null) {
    missing.push("Asking Price");
  }
  return missing;
}

/** Validation for edit mode — format checks; asking price required when lot is still editable. */
function validateEdit(
  values: LotFormFieldsValues,
  options: { coreFieldsDisabled: boolean }
): LotFormFieldsErrors {
  const errors: LotFormFieldsErrors = {};
  if (values.category.trim() && !isLotCategory(values.category)) {
    errors.category = "Please select a valid category.";
  }
  if (values.weight.trim()) {
    const w = parseFloat(values.weight.replace(/[^0-9.]/g, ""));
    if (!Number.isNaN(w) && w <= 0) errors.weight = "Weight must be positive.";
  }
  if (!options.coreFieldsDisabled) {
    if (values.buyNowPrice == null) {
      errors.buyNowPrice = "Asking price is required.";
    } else if (values.buyNowPrice < 0) {
      errors.buyNowPrice = "Asking price must be 0 or greater.";
    }
  } else if (values.buyNowPrice != null && values.buyNowPrice < 0) {
    errors.buyNowPrice = "Asking price must be 0 or greater.";
  }
  return errors;
}

export function LotForm({
  mode,
  initialData,
  value: controlledValue,
  onChange: controlledOnChange,
  addressLookup: addressLookupProp,
  sellers,
  territories,
  allBadges,
  selectedBadgeIds,
  onBadgeToggle,
  onSubmit,
  showPostCloseInForm = true,
  formId,
  hideFooter = false,
  onSubmittingChange,
  onSubmitDraft,
  className,
  allVaccines,
  toggledVaccineIds,
  onToggleVaccine,
}: LotFormProps) {
  const [internalValues, setInternalValues] = useState<LotFormFieldsValues>(() =>
    mode === "edit" && initialData ? lotToFormValues(initialData) : { ...DEFAULT_VALUES }
  );
  const [errors, setErrors] = useState<LotFormFieldsErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isControlled = controlledValue != null && controlledOnChange != null;
  const values = isControlled ? controlledValue : internalValues;
  const isEditMode = mode === "edit";

  const status = mode === "edit" ? initialData?.status : LOT_LIFECYCLE_STATUS.DRAFT;
  const isActive = status === LOT_LIFECYCLE_STATUS.ACTIVE;
  const isClosed = status === LOT_LIFECYCLE_STATUS.CLOSED;
  const isWithdrawn = status === LOT_LIFECYCLE_STATUS.WITHDRAWN;
  const isPendingClose = status === LOT_LIFECYCLE_STATUS.PENDING_CLOSE;
  const coreFieldsDisabled =
    mode === "edit" && (isClosed || isWithdrawn || isPendingClose);
  const showPostCloseStatus = mode === "edit" && isClosed && showPostCloseInForm;

  // Soft warnings for edit mode (missing recommended fields)
  const editWarnings = useMemo(() => {
    if (!isEditMode) return [];
    return getEditWarnings(values, coreFieldsDisabled);
  }, [isEditMode, values, coreFieldsDisabled]);

  const handleChange = useCallback(
    <K extends keyof LotFormFieldsValues>(field: K, value: LotFormFieldsValues[K]) => {
      if (isControlled && controlledOnChange) {
        controlledOnChange(field, value);
      } else {
        setInternalValues((prev) => ({ ...prev, [field]: value }));
      }
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [isControlled, controlledOnChange]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const nextErrors = isEditMode
        ? validateEdit(values, { coreFieldsDisabled })
        : validateCreate(values);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;
      const submitter = (e.nativeEvent as SubmitEvent).submitter as
        | HTMLButtonElement
        | undefined;
      const isDraft =
        submitter?.getAttribute?.("value") === "draft" && mode === "create";
      setIsSubmitting(true);
      onSubmittingChange?.(true);
      const result = isDraft
        ? onSubmitDraft?.(values)
        : onSubmit?.(values);
      const promise =
        result != null && typeof (result as Promise<unknown>)?.then === "function"
          ? (result as Promise<unknown>)
          : null;
      if (promise) {
        promise.finally(() => {
          setIsSubmitting(false);
          onSubmittingChange?.(false);
        });
      } else {
        setTimeout(() => {
          setIsSubmitting(false);
          onSubmittingChange?.(false);
        }, 500);
      }
    },
    [
      values,
      onSubmit,
      onSubmitDraft,
      onSubmittingChange,
      mode,
      isEditMode,
      coreFieldsDisabled,
    ]
  );

  return (
    <form
      id={formId}
      onSubmit={handleSubmit}
      className={cn("space-y-6", className)}
    >
      {mode === "edit" && isActive && <ActiveLotWarning />}

      <LotFormFields
        values={values}
        errors={errors}
        onChange={handleChange}
        addressLookup={addressLookupProp ?? {
          territoryLookupResult: null,
          lookupLoading: false,
          lookupError: null,
          onLookup: async () => {},
        }}
        sellers={sellers}
        territories={territories}
        allBadges={allBadges}
        selectedBadgeIds={selectedBadgeIds}
        onBadgeToggle={onBadgeToggle}
        coreFieldsDisabled={coreFieldsDisabled}
        showPostCloseStatus={showPostCloseStatus}
        allVaccines={allVaccines}
        toggledVaccineIds={toggledVaccineIds}
        onToggleVaccine={onToggleVaccine}
      />

      {/* Soft warnings for edit mode — missing recommended fields */}
      {isEditMode && editWarnings.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-800">
            The following fields are recommended: {editWarnings.join(", ")}
          </p>
        </div>
      )}

      {!hideFooter && (
        <div className={cn("flex justify-end pt-4", border.t)}>
          <Button
            type="submit"
            disabled={isSubmitting}
            isLoading={isSubmitting}
          >
            {mode === "create" ? "Create Lot" : "Save Changes"}
          </Button>
        </div>
      )}
    </form>
  );
}
