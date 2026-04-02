"use client";

import { RouteGuard } from "@/components/auth/RouteGuard";

const BIDDER_ROLES = ["bidder"] as const;

export default function BidderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={BIDDER_ROLES}>
      <div className="flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]">
        <main className="min-h-0 flex-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </RouteGuard>
  );
}
