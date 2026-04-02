"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import {
  modalBackdrop,
  modalBackdropAnimation,
  modalOverlay,
  modalOverlayAnimation,
  modalPanelAnimation,
  modalPanelEnter,
  modalPanelExit,
} from "@/styles/uiVariants";
import { VET_HEALTH_CHECK_PDF_HREF } from "./lotDetailsConstants";

export interface HealthCertificateSpecsModalProps {
  open: boolean;
  onClose: () => void;
}

const PANEL =
  "relative w-full max-w-6xl max-h-[min(90vh,900px)] overflow-y-auto rounded-none border border-[#5c4d42] p-6 pt-12 shadow-lg focus:outline-none sm:p-8 sm:pt-14";

const SPEC_BOX =
  "border border-[#5c4d42] bg-white p-4 text-sm leading-relaxed text-[#3d2f24]";

function SpecList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-0.5 pl-5 marker:text-[#3d2f24]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function HealthCertificateSpecsModal({
  open,
  onClose,
}: HealthCertificateSpecsModalProps) {
  const [visible, setVisible] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") onClose();
    },
    [open, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const t = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(t);
        document.body.style.overflow = "";
      };
    }
    setVisible(false);
    document.body.style.overflow = "";
  }, [open]);

  if (!open) return null;

  const content = (
    <div
      className={cn(
        modalOverlay,
        modalOverlayAnimation,
        visible ? "opacity-100" : "opacity-0"
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="health-specs-title"
      aria-describedby="health-specs-intro"
    >
      <div
        className={cn(
          modalBackdrop,
          modalBackdropAnimation,
          visible ? "opacity-100" : "opacity-0"
        )}
        aria-hidden
        onClick={onClose}
      />
      <div
        className={cn(
          PANEL,
          "bg-[#DED8CD]",
          modalPanelAnimation,
          visible ? modalPanelEnter : modalPanelExit
        )}
        style={{ color: "#3d2f24" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center text-2xl font-light leading-none text-[#3d2f24] hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3d2f24] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DED8CD]"
          aria-label="Close health certificate information"
        >
          ×
        </button>

        <h2
          id="health-specs-title"
          className="text-center text-xl font-bold uppercase tracking-wide text-[#3d2f24] sm:text-2xl"
        >
          Health certificate specs
        </h2>

        <p
          id="health-specs-intro"
          className="mx-auto mt-4 max-w-4xl text-center text-sm leading-relaxed text-[#3d2f24] sm:text-base"
        >
          All cattle sold through Stockmans Choice Auction must meet minimum
          health certification standards. Each animal in the available lots must
          be accompanied by a valid health certificate signed by a licensed
          veterinarian, ensuring compliance and transparency throughout the
          auction process. To download the required Vet Health Certificate and a
          copy of our Health and Category Requirements,{" "}
          <a
            href={VET_HEALTH_CHECK_PDF_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline hover:opacity-90"
          >
            click here
          </a>
          .
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className={SPEC_BOX}>
            <p>
              Must be vaccinated at least 2 weeks before sale with an 8 or 9 way
              Clostridium vaccine containing the following strains:
            </p>
            <SpecList
              items={[
                "Chauvoei",
                "Septicum",
                "Novyi",
                "Sordellii",
                "Perfringens types C & D",
                "Tetani",
                "Haemolyticum",
              ]}
            />
          </div>

          <div className={SPEC_BOX}>
            <p>
              Must be vaccinated at least 2 weeks before sale with a killed or
              modified live virus vaccine containing the following components:
            </p>
            <SpecList
              items={[
                "Infectious Bovine Rhinotracheitis (IBR)",
                "BVD Types 1 & 2",
                "Parainfluenza 3 (PI3)",
                "Bovine Respiratory Syncytial",
                "Mannheimia haemolyticum",
                "Histophilus somnus",
              ]}
            />
          </div>

          <div className={SPEC_BOX}>
            <p>
              Must be vaccinated at least 2 weeks before sale with a vaccine
              containing the following strains of leptospirosis:
            </p>
            <SpecList
              items={[
                "Canicola",
                "Grippotyphosa",
                "Hardjo-bovis",
                "Icterohaemorrhagiae",
                "Pomona",
              ]}
            />
          </div>

          <div className={SPEC_BOX}>
            <p>
              Must be dewormed with an oral, injectable or topical dewormer
              within 60 days of sale.
            </p>
            <hr className="my-4 border-[#5c4d42]" />
            <p>
              Must provide completed{" "}
              <a
                href={VET_HEALTH_CHECK_PDF_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline hover:opacity-90"
              >
                Vet Health Check
              </a>{" "}
              form signed by Veterinarian and Owner.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
