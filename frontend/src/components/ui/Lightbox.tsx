"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import { lightboxOverlay, lightboxButton } from "@/styles/uiVariants";

export type LightboxItem = { type: "image"; url: string } | { type: "video"; url: string };

export interface LightboxProps {
  open: boolean;
  items: LightboxItem[];
  currentIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function Lightbox({
  open,
  items,
  currentIndex,
  onClose,
  onIndexChange,
}: LightboxProps) {
  const item = items[currentIndex];
  const hasMultiple = items.length > 1;
  const canPrev = hasMultiple && currentIndex > 0;
  const canNext = hasMultiple && currentIndex < items.length - 1;

  const goPrev = useCallback(() => {
    if (canPrev) onIndexChange(currentIndex - 1);
  }, [canPrev, currentIndex, onIndexChange]);

  const goNext = useCallback(() => {
    if (canNext) onIndexChange(currentIndex + 1);
  }, [canNext, currentIndex, onIndexChange]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose, goPrev, goNext]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open || !item) return null;

  const content = (
    <div
      className={lightboxOverlay}
      role="dialog"
      aria-modal="true"
      aria-label="Media viewer"
    >
      <button
        type="button"
        onClick={onClose}
        className={cn(lightboxButton, "absolute right-4 top-4 z-10")}
        aria-label="Close"
      >
        <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden
      />
      {hasMultiple && canPrev && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goPrev(); }}
          className={cn(lightboxButton, "absolute left-2 top-1/2 z-10 -translate-y-1/2")}
          aria-label="Previous"
        >
          <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      {hasMultiple && canNext && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); goNext(); }}
          className={cn(lightboxButton, "absolute right-2 top-1/2 z-10 -translate-y-1/2")}
          aria-label="Next"
        >
          <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
      <div
        className="relative max-h-full max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === "image" ? (
          <Image
            src={item.url}
            alt=""
            width={1200}
            height={800}
            className="max-h-[90vh] w-auto max-w-full object-contain"
            unoptimized
          />
        ) : (
          <video
            src={item.url}
            controls
            autoPlay
            className="max-h-[90vh] max-w-full"
          >
            Your browser does not support the video tag.
          </video>
        )}
      </div>
      {hasMultiple && (
        <p className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-sm text-white/80">
          {currentIndex + 1} / {items.length}
        </p>
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}
