"use client";

import type { PostCloseStatus } from "@/lib/types";
import { POST_CLOSE_STATUS_LABELS } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import { formLabel, inputBase, cardTitle } from "@/styles/uiVariants";
import { typography } from "@/styles/tokens";

const STATUS_ORDER: PostCloseStatus[] = [
  "pending_payment",
  "paid",
  "ready_for_pickup",
  "completed",
];

export interface PostCloseStatusSectionProps {
  /** Current post-close status (null = not set). */
  value: PostCloseStatus | null;
  onChange?: (value: PostCloseStatus | null) => void;
  disabled?: boolean;
  className?: string;
}

export function PostCloseStatusSection({
  value,
  onChange,
  disabled = false,
  className,
}: PostCloseStatusSectionProps) {
  const ordered = [...STATUS_ORDER];

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle className={cardTitle}>Post-Close Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {onChange && !disabled && (
          <div>
            <label htmlFor="post-close-status-select" className={formLabel}>
              Status
            </label>
            <select
              id="post-close-status-select"
              value={value ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                onChange?.(v ? (v as PostCloseStatus) : null);
              }}
              className={inputBase}
            >
              <option value="">—</option>
              {(Object.keys(POST_CLOSE_STATUS_LABELS) as PostCloseStatus[]).map(
                (opt) => (
                  <option key={opt} value={opt}>
                    {POST_CLOSE_STATUS_LABELS[opt]}
                  </option>
                )
              )}
            </select>
          </div>
        )}

        <div className="relative pl-5" role="list" aria-label="Post-close timeline">
          <div
            className="absolute left-1.5 top-0 bottom-0 w-0.5 bg-[var(--border)]"
            aria-hidden
          />
          {ordered.map((status, index) => {
            const isCurrent = value === status;
            const isPast =
              value &&
              ordered.indexOf(value) >= 0 &&
              index <= ordered.indexOf(value);
            return (
              <div
                key={status}
                role="listitem"
                className={cn(
                  "relative pb-4 last:pb-0",
                  isCurrent && "font-medium text-[var(--primary)]"
                )}
              >
                <span
                  className={cn(
                    "absolute left-0 flex h-3 w-3 -translate-x-[7px] -translate-y-[-4px] rounded-none border-2 border-[var(--border)] bg-white",
                    isCurrent && "border-[var(--primary)] bg-[var(--primary)]",
                    isPast &&
                      !isCurrent &&
                      "border-[var(--ink-muted)] bg-[var(--ink-muted)]"
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    "ml-2 text-sm",
                    isCurrent
                      ? "text-[var(--primary)]"
                      : isPast
                        ? "text-[var(--ink-muted)]"
                        : "text-[var(--ink)]"
                  )}
                >
                  {POST_CLOSE_STATUS_LABELS[status]}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
