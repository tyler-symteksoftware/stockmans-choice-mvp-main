"use client";

import { useState, useEffect } from "react";
import type { Badge } from "@/lib/types";

export interface BadgeToggleGridProps {
  allBadges: Badge[];
  selectedBadgeIds: number[];
  onToggle: (badgeId: number) => void;
  disabled?: boolean;
}

export function BadgeToggleGrid({
  allBadges,
  selectedBadgeIds,
  onToggle,
  disabled = false,
}: BadgeToggleGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {allBadges.map((badge) => {
        const selected = selectedBadgeIds.includes(badge.id);
        return (
          <button
            key={badge.id}
            type="button"
            onClick={() => onToggle(badge.id)}
            disabled={disabled}
            className={`flex flex-col items-center gap-2 rounded-none border p-3 text-center transition-colors ${
              selected
                ? "border-[var(--primary)] bg-[var(--primary)]/10"
                : "border-[var(--border)] bg-white hover:border-[var(--primary)]/50"
            } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
          >
            <InlineSvg src={badge.imageUrl} alt={badge.name} />
            <span className="text-xs font-medium text-[var(--ink)]">
              {badge.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function InlineSvg({ src, alt }: { src: string; alt: string }) {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load SVG");
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setSvgContent(text);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (hasError || (!svgContent && !src)) {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-gray-100 text-xs text-gray-500">
        {alt.charAt(0)}
      </span>
    );
  }

  if (!svgContent) {
    return <span className="h-10 w-10 shrink-0" />;
  }

  return (
    <span
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
      role="img"
      aria-label={alt}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
}
