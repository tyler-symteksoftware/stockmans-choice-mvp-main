import type { Territory } from "@/lib/types/territory";

export const HEALTH_INFO_HREF =
  "https://www.stockmanschoiceauction.com/health";

/** Served from `public/documents/SCA-Vet-Health-Check.pdf` */
export const VET_HEALTH_CHECK_PDF_HREF = "/documents/SCA-Vet-Health-Check.pdf";

export function territoryManagerInline(t: Territory): string | null {
  const name = t.managerName?.trim() ?? "";
  const phone = t.managerPhone?.trim() ?? "";
  const email = t.managerEmail?.trim() ?? "";
  if (!name && !phone && !email) return null;
  if (!name && !phone) return email;
  const phonePart = phone
    ? phone.startsWith("(")
      ? phone
      : `(${phone})`
    : "";
  if (name && phonePart) return `${name} ${phonePart}`;
  if (name) return name;
  if (phonePart) return phonePart;
  return email;
}
