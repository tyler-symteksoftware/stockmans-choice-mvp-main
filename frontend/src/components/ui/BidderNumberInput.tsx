"use client";

import { forwardRef, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { formLabel, inputBase, inputError } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";
import {
  formatBidderNumberForInput,
  parseBidderNumberInput,
} from "@/lib/utils/format";

export interface BidderNumberInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  label?: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

export const BidderNumberInput = forwardRef<
  HTMLInputElement,
  BidderNumberInputProps
>(
  (
    {
      value,
      onChange,
      label,
      error,
      hint,
      placeholder,
      disabled,
      required,
      id: idProp,
      className,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const inputId =
      idProp ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const parsed = parseBidderNumberInput(e.target.value);
        onChange(parsed);
      },
      [onChange]
    );

    const displayValue = formatBidderNumberForInput(value);

    return (
      <div className="w-full">
        {label != null && (
          <label htmlFor={inputId} className={formLabel}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error && `${inputId}-error`, hint && `${inputId}-hint`]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={cn(inputBase, error && inputError, className)}
        />
        {error != null && (
          <p
            id={inputId ? `${inputId}-error` : undefined}
            className={typography.error}
          >
            {error}
          </p>
        )}
        {hint != null && !error && (
          <p
            id={inputId ? `${inputId}-hint` : undefined}
            className={typography.hint}
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

BidderNumberInput.displayName = "BidderNumberInput";
