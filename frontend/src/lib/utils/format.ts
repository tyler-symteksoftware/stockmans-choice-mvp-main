export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format a number for display in a currency input field (e.g. $100,000).
 * Returns empty string for null/NaN.
 */
export function formatCurrencyForInput(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

/**
 * Parse a currency input string (e.g. "$1,234" or "1234") to a number.
 * Strips $ and commas; allows digits only. Returns null for empty/invalid.
 */
export function parseCurrencyInput(input: string): number | null {
  const stripped = input.replace(/[^0-9]/g, "");
  if (stripped === "") return null;
  const n = Number.parseInt(stripped, 10);
  return Number.isNaN(n) ? null : n;
}

const BIDDER_NUMBER_PREFIX = "B";

/**
 * Format a numeric bidder number for display in an input (e.g. B1002).
 * Returns empty string for null/undefined/NaN.
 */
export function formatBidderNumberForInput(
  value: number | null | undefined
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) return "";
  return `${BIDDER_NUMBER_PREFIX}${n}`;
}

/**
 * Parse a bidder number input string (e.g. "B1002" or "1002") to a number.
 * Strips non-digits. Returns null for empty/invalid.
 */
export function parseBidderNumberInput(input: string): number | null {
  const stripped = input.replace(/\D/g, "");
  if (stripped === "") return null;
  const n = Number.parseInt(stripped, 10);
  return Number.isNaN(n) ? null : n;
}

/**
 * Convert numeric bidder number to full bidder number string (e.g. 1002 -> "B1002").
 */
export function toBidderNumberString(num: number): string {
  return `${BIDDER_NUMBER_PREFIX}${num}`;
}

/** US NANP local number: 10 digits max stored as raw string (e.g. "5551424932"). */
export const US_PHONE_DIGITS_MAX = 10;

/**
 * Strip to digits only, cap at {@link US_PHONE_DIGITS_MAX}. Use for stored values and parsing.
 */
export function normalizeUsPhoneDigits(value: string | null | undefined): string {
  if (value == null) return "";
  return value.replace(/\D/g, "").slice(0, US_PHONE_DIGITS_MAX);
}

/**
 * Format raw digits as (555) 142-4932. Empty input yields "".
 */
export function formatUsPhoneDisplay(digits: string | null | undefined): string {
  const d = normalizeUsPhoneDigits(digits);
  if (d.length === 0) return "";
  if (d.length <= 3) {
    return d.length === 3 ? `(${d})` : `(${d}`;
  }
  if (d.length <= 6) {
    return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  }
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/**
 * Parse tel input (typing or paste) to raw digits only, max 10.
 */
export function parseUsPhoneInput(raw: string): string {
  return normalizeUsPhoneDigits(raw);
}
