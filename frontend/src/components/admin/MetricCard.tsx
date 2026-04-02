import { forwardRef, type HTMLAttributes } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { cn } from "@/lib/utils/cn";
import { typography } from "@/styles/tokens";

export interface MetricCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  value: React.ReactNode;
  /** Optional subtitle or description below the value */
  subtitle?: string;
}

export const MetricCard = forwardRef<HTMLDivElement, MetricCardProps>(
  ({ className, title, value, subtitle, ...props }, ref) => (
    <Card ref={ref} className={cn(className)} {...props}>
      <CardHeader className="pb-2">
        <CardTitle className={typography.cardTitleMuted}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className={cn(typography.body, "text-2xl font-bold")}>{value}</p>
        {subtitle && (
          <p className={cn(typography.bodySm, "mt-1")}>{subtitle}</p>
        )}
      </CardContent>
    </Card>
  )
);

MetricCard.displayName = "MetricCard";
