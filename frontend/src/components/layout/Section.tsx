"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { spacing } from "@/styles/tokens";
import { sectionContainer, sectionContainerSm } from "@/styles/uiVariants";

export interface SectionProps extends HTMLAttributes<HTMLDivElement> {
  /** "default" = space-y-8, "sm" = space-y-6 */
  spacing?: "default" | "sm";
}

export const Section = forwardRef<HTMLDivElement, SectionProps>(
  ({ className, spacing: spacingVariant = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        spacingVariant === "sm" ? sectionContainerSm : sectionContainer,
        className
      )}
      {...props}
    />
  )
);
Section.displayName = "Section";
