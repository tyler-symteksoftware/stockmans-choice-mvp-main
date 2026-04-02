"use client";

import { cn } from "@/lib/utils/cn";
import type { MediaLink } from "@/lib/types/media";
import type { PendingUpload } from "@/hooks/useLotForm";
import { MediaPreviewItem } from "./MediaPreviewItem";
import type { MediaPreviewItemSource } from "./MediaPreviewItem";

export interface MediaPreviewGridProps {
  /** Existing media (already on server). Exclude items that are in pendingDeletes. */
  existingMedia: MediaLink[];
  /** Media marked for deletion (shown but could show a "will be removed" state if desired). */
  pendingDeletes: MediaLink[];
  /** Files selected but not yet uploaded. */
  pendingUploads: PendingUpload[];
  onRemoveExisting: (media: MediaLink) => void;
  onRemovePending: (index: number) => void;
  disabled?: boolean;
  className?: string;
}

export function MediaPreviewGrid({
  existingMedia,
  pendingDeletes,
  pendingUploads,
  onRemoveExisting,
  onRemovePending,
  disabled = false,
  className,
}: MediaPreviewGridProps) {
  const visibleExisting = existingMedia.filter(
    (m) => !pendingDeletes.some((d) => d.id === m.id)
  );

  const existingItems: MediaPreviewItemSource[] = visibleExisting.map(
    (media) => ({ kind: "existing", media })
  );
  const pendingItems: MediaPreviewItemSource[] = pendingUploads.map(
    (upload) => ({ kind: "pending", upload })
  );
  const allItems = [...existingItems, ...pendingItems];

  if (allItems.length === 0) {
    return (
      <p className={cn("text-sm text-[var(--ink-muted)]", className)}>
        No media yet. Add photos, video, or documents above.
      </p>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
        className
      )}
    >
      {existingItems.map((source) => (
        <MediaPreviewItem
          key={`existing-${source.kind === "existing" ? source.media.id : ""}`}
          source={source}
          onRemove={() => {
            if (source.kind === "existing") onRemoveExisting(source.media);
          }}
          disabled={disabled}
        />
      ))}
      {pendingItems.map((source, index) => (
        <MediaPreviewItem
          key={`pending-${index}-${source.kind === "pending" ? source.upload.file.name : ""}`}
          source={source}
          onRemove={() => onRemovePending(index)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
