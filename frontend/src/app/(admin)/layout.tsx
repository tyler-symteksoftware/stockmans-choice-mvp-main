"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";
import { layout, spacing } from "@/styles/tokens";
import { cn } from "@/lib/utils/cn";

const ADMIN_ROLES = ["admin"] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={ADMIN_ROLES}>
      <div className="flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]">
        <main className="min-h-0 flex-1">
          <div className={cn(layout.container, spacing.pageY)}>
            {children}
          </div>
        </main>
      </div>
    </RouteGuard>
  );
}
