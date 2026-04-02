"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { cardVariants } from "@/styles/uiVariants";

export interface CardContainerProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContainer = forwardRef<HTMLDivElement, CardContainerProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants.default, className)}
      {...props}
    />
  )
);
CardContainer.displayName = "CardContainer";
