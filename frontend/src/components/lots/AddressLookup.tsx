"use client";

import type { TerritoryLookupResult } from "@/lib/api/mapbox";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { typography } from "@/styles/tokens";

export interface AddressLookupProps {
  addressQuery: string;
  onAddressQueryChange: (value: string) => void;
  onLookup: () => Promise<void>;
  territoryLookupResult: TerritoryLookupResult | null;
  lookupLoading: boolean;
  lookupError: string | null;
  /** Form-level error (e.g. "Location is required") */
  error?: string;
  disabled?: boolean;
}

export function AddressLookup({
  addressQuery,
  onAddressQueryChange,
  onLookup,
  territoryLookupResult,
  lookupLoading,
  lookupError,
  error,
  disabled = false,
}: AddressLookupProps) {
  const displayError = error ?? lookupError;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Input
            label="Address *"
            value={addressQuery}
            onChange={(e) => onAddressQueryChange(e.target.value)}
            disabled={disabled}
            placeholder="Enter address to look up location"
            error={displayError ?? undefined}
            aria-invalid={!!displayError}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={onLookup}
          disabled={disabled || lookupLoading}
          isLoading={lookupLoading}
          className="sm:shrink-0"
        >
          {lookupLoading ? "Looking up…" : "Lookup Address"}
        </Button>
      </div>
      {territoryLookupResult && (
        <div className="rounded-none border border-[var(--border)] bg-[var(--background-subtle)] p-4">
          <p className="text-sm font-medium text-[var(--ink-muted)]">
            Resolved Address
          </p>
          <p className={typography.body}>{territoryLookupResult.resolvedAddress}</p>
        </div>
      )}
    </div>
  );
}
