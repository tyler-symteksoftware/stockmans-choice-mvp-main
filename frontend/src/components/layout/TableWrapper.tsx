"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
import { tableWrapper } from "@/styles/uiVariants";

export interface TableWrapperProps extends HTMLAttributes<HTMLDivElement> {}

export const TableWrapper = forwardRef<HTMLDivElement, TableWrapperProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn(tableWrapper, className)} {...props}>
      {children}
    </div>
  )
);
TableWrapper.displayName = "TableWrapper";
