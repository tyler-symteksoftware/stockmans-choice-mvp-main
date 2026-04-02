"use client";

import { forwardRef, useCallback } from "react";
import { cn } from "@/lib/utils/cn";
import { formLabel, inputBase, inputError } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";
import { formatUsPhoneDisplay, parseUsPhoneInput } from "@/lib/utils/format";

export interface PhoneInputProps {
  /** Raw digits only (e.g. "" or "5551424932"), max 10. */
  value: string;
  onChange: (digits: string) => void;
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

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      value,
      onChange,
      label,
      error,
      hint,
      placeholder = "(555) 142-4932",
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
        onChange(parseUsPhoneInput(e.target.value));
      },
      [onChange]
    );

    const displayValue = formatUsPhoneDisplay(value);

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
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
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

PhoneInput.displayName = "PhoneInput";
