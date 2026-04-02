"use client";

import { useState } from "react";
import Image from "next/image";
import type { Lot } from "@/lib/types";
import { Lightbox, type LightboxItem } from "@/components/ui/Lightbox";
import { cn } from "@/lib/utils/cn";

function getGalleryItems(lot: Lot): LightboxItem[] {
  const links = lot.mediaLinks ?? [];
  const photos = links.filter((m) => m.type === "photo").map((m) => ({ type: "image" as const, url: m.url }));
  const videos = links.filter((m) => m.type === "video").map((m) => ({ type: "video" as const, url: m.url }));
  const items: LightboxItem[] =
    photos.length > 0
      ? [...photos, ...videos]
      : videos.length > 0
        ? videos
        : [{ type: "image" as const, url: "/Cow.png" }];
  return items;
}

export interface LotMediaGalleryProps {
  lot: Lot;
  size?: "card" | "expanded";
  className?: string;
}

export function LotMediaGallery({
  lot,
  size = "card",
  className,
}: LotMediaGalleryProps) {
  const items = getGalleryItems(lot);
  const documentLinks = (lot.mediaLinks ?? []).filter((m) => m.type === "document");
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current = items[index];
  const hasMultiple = items.length > 1;
  const canPrev = hasMultiple && index > 0;
  const canNext = hasMultiple && index < items.length - 1;

  const goPrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canPrev) setIndex((i) => i - 1);
  };

  const goNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canNext) setIndex((i) => i + 1);
  };

  const openLightbox = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLightboxOpen(true);
  };

  const containerClass =
    size === "expanded"
      ? "aspect-[4/3] min-h-[320px] max-h-[480px]"
      : "flex-1 min-h-[140px]";

  return (
    <>
      <div
        className={cn(
          "relative flex flex-col overflow-hidden bg-[var(--surface-muted)]",
          className
        )}
      >
        <div
          className={cn(
            "relative w-full cursor-pointer overflow-hidden",
            containerClass
          )}
          onClick={openLightbox}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setLightboxOpen(true);
            }
          }}
          aria-label="View media in lightbox"
        >
          {current.type === "image" ? (
            <Image
              src={current.url}
              alt=""
              fill
              className={size === "expanded" ? "object-contain" : "object-cover"}
              sizes={size === "expanded" ? "50vw" : "400px"}
              unoptimized
              loading={size === "card" && current.url === "/Cow.png" ? "eager" : undefined}
            />
          ) : (
            <video
              src={current.url}
              controls
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full object-contain"
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>
        {hasMultiple && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 rounded-none bg-black/50 px-2 py-1">
            <button
              type="button"
              onClick={goPrev}
              disabled={!canPrev}
              className="rounded-none p-1 text-white hover:bg-white/20 disabled:opacity-40"
              aria-label="Previous media"
            >
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="flex items-center px-1 text-xs text-white">
              {index + 1}/{items.length}
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={!canNext}
              className="rounded-none p-1 text-white hover:bg-white/20 disabled:opacity-40"
              aria-label="Next media"
            >
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {documentLinks.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {documentLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-[var(--primary)] hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              View PDF / document
            </a>
          ))}
        </div>
      )}
      <Lightbox
        open={lightboxOpen}
        items={items}
        currentIndex={index}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setIndex}
      />
    </>
  );
}
