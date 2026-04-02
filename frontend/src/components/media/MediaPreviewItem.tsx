"use client";

import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import type { MediaLink } from "@/lib/types/media";
import type { PendingUpload } from "@/hooks/useLotForm";

export type MediaPreviewItemSource =
  | { kind: "existing"; media: MediaLink }
  | { kind: "pending"; upload: PendingUpload };

export interface MediaPreviewItemProps {
  source: MediaPreviewItemSource;
  onRemove: () => void;
  disabled?: boolean;
  className?: string;
}

function getUrl(source: MediaPreviewItemSource): string {
  return source.kind === "existing" ? source.media.url : source.upload.previewUrl;
}

function getType(source: MediaPreviewItemSource): "photo" | "video" | "document" {
  return source.kind === "existing" ? source.media.type : source.upload.type;
}

function getFilename(source: MediaPreviewItemSource): string {
  if (source.kind === "pending") return source.upload.file.name;
  const url = source.media.url;
  const segment = url.split("/").pop() ?? "";
  return segment || "Document";
}

export function MediaPreviewItem({
  source,
  onRemove,
  disabled = false,
  className,
}: MediaPreviewItemProps) {
  const url = getUrl(source);
  const type = getType(source);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-none border border-[var(--border)] bg-[var(--surface-muted)]",
        className
      )}
    >
      {type === "photo" && (
        <div className="relative aspect-square w-full min-w-[80px]">
          <Image
            src={url}
            alt=""
            fill
            className="object-cover"
            unoptimized
            sizes="120px"
          />
        </div>
      )}
      {type === "video" && (
        <div className="aspect-video w-full min-w-[120px]">
          <video
            src={url}
            controls
            className="h-full w-full object-contain"
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}
      {type === "document" && (
        <div className="flex min-h-[80px] min-w-[120px] flex-col items-center justify-center gap-1 p-3">
          <svg
            className="h-10 w-10 text-[var(--ink-muted)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <span className="max-w-full truncate text-center text-xs text-[var(--ink-muted)]">
            {getFilename(source)}
          </span>
        </div>
      )}

      {!disabled && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute right-1 top-1 rounded-none bg-black/50 p-1.5 text-white hover:bg-black/70"
          aria-label="Remove"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
