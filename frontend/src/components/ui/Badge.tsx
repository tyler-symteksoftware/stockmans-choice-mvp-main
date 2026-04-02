import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import type { LotStatus } from "@/lib/statusStyles";
import { getLotStatusStyles } from "@/lib/statusStyles";
import { badgeBase, badgeVariants } from "@/styles/uiVariants";

export type BadgeVariant =
  | "default"
  | "draft"
  | "active"
  | "closed"
  | "withdrawn"
  | "success"
  | "warning";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** When set, uses centralized lot status styles and label; overrides variant. */
  lotStatus?: LotStatus;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", lotStatus, children, ...props }, ref) => {
    const statusStyle = lotStatus ? getLotStatusStyles(lotStatus) : null;
    const content = statusStyle ? statusStyle.label : children;
    const styleClass = statusStyle ? statusStyle.className : badgeVariants[variant];

    return (
      <span
        ref={ref}
        role="status"
        className={cn(badgeBase, styleClass, className)}
        {...props}
      >
        {content}
      </span>
    );
  }
);

Badge.displayName = "Badge";
