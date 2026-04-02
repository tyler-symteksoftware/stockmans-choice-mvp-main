"use client";

import Image from "next/image";
import type { Lot } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

export interface LotMediaBlockProps {
  lot: Lot;
  className?: string;
  /** Larger layout for expanded view */
  size?: "card" | "expanded";
}

export function LotMediaBlock({
  lot,
  className,
  size = "card",
}: LotMediaBlockProps) {
  const links = lot.mediaLinks ?? [];
  const photoLinks = links.filter((m) => m.type === "photo");
  const videoLink = links.find((m) => m.type === "video");
  const imageSrc = photoLinks.length > 0 ? photoLinks[0].url : "/Cow.png";
  const aspectClass =
    size === "expanded"
      ? "aspect-[4/3] min-h-[280px]"
      : "aspect-video min-h-[180px]";

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-none bg-[var(--surface-muted)]",
        className
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-none",
          aspectClass
        )}
      >
        <Image
          src={imageSrc}
          alt=""
          fill
          className="object-cover"
          sizes={size === "expanded" ? "50vw" : "40vw"}
          unoptimized
        />
      </div>
      {videoLink?.url ? (
        <div className="mt-2 rounded-none overflow-hidden">
          <video
            src={videoLink.url}
            controls
            className="w-full max-h-48 object-contain bg-black"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      ) : null}
    </div>
  );
}
