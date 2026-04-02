"use client";

import Image from "next/image";
import type { Lot } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

export interface LotCardVideoProps {
  lot: Lot;
  /** Browse cards use compact height; expanded lot page uses a taller video area. */
  size?: "card" | "expanded";
  className?: string;
}

function firstVideoUrl(lot: Lot): string | null {
  const links = lot.mediaLinks ?? [];
  const videos = links.filter((m) => m.type === "video");
  if (videos.length === 0) return null;
  return videos.sort((a, b) => a.sequenceOrder - b.sequenceOrder)[0]?.url ?? null;
}

const sizeClasses = {
  card: {
    wrap: "min-h-[200px] lg:min-h-[240px]",
    video: "min-h-[200px] lg:min-h-[240px]",
    placeholder: "min-h-[200px] lg:min-h-[240px]",
  },
  expanded: {
    wrap: "min-h-[280px] md:min-h-[360px] lg:min-h-[420px] xl:min-h-[480px]",
    video: "min-h-[280px] md:min-h-[360px] lg:min-h-[420px] xl:min-h-[480px]",
    placeholder: "min-h-[280px] md:min-h-[360px] lg:min-h-[420px] xl:min-h-[480px]",
  },
} as const;

/** Single video or placeholder (no slideshow, no photos). */
export function LotCardVideo({
  lot,
  size = "card",
  className,
}: LotCardVideoProps) {
  const url = firstVideoUrl(lot);
  const s = sizeClasses[size];

  return (
    <div
      className={cn(
        "relative flex flex-1 flex-col overflow-hidden bg-[var(--surface-muted)] h-full",
        s.wrap,
        className
      )}
    >
      {url ? (
        <video
          src={url}
          controls
          className={cn("h-full w-full flex-1 object-contain", s.video)}
          onClick={(e) => e.stopPropagation()}
        >
          Your browser does not support the video tag.
        </video>
      ) : (
        <div className={cn("relative flex-1", s.placeholder)}>
          <Image
            src="/Video Coming Soon.png"
            alt="Video coming soon"
            fill
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}
