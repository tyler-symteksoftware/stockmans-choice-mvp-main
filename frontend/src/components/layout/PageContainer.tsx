"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { layout, spacing } from "@/styles/tokens";

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** If true, adds vertical padding (py-8). Default true. */
  withPaddingY?: boolean;
}

export const PageContainer = forwardRef<HTMLDivElement, PageContainerProps>(
  ({ className, withPaddingY = true, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        layout.container,
        withPaddingY && spacing.pageY,
        className
      )}
      {...props}
    />
  )
);
PageContainer.displayName = "PageContainer";
