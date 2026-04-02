"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import type { AuthRole } from "@/context/AuthContext";
import { REDIRECTS } from "@/lib/constants/routes";

export interface RouteGuardProps {
  children: ReactNode;
  /** Roles that are allowed. Empty = no one (redirect). */
  allowedRoles: readonly AuthRole[];
}

export function RouteGuard({ children, allowedRoles }: RouteGuardProps) {
  const { role, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    const isAllowed =
      role !== null && allowedRoles.length > 0 && allowedRoles.includes(role);

    if (isAllowed) return;

    if (role === null) {
      router.replace(REDIRECTS.unauthenticated);
      return;
    }

    if (role === "admin") {
      router.replace(REDIRECTS.adminDefault);
      return;
    }

    if (role === "bidder") {
      router.replace(REDIRECTS.bidderDefault);
      return;
    }

    router.replace(REDIRECTS.unauthenticated);
  }, [role, isLoading, allowedRoles, router, pathname]);

  if (isLoading) {
    return (
      <div
        className="flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]"
        role="status"
        aria-label="Loading"
      >
        <div className="flex flex-1 items-center justify-center">
          <span className="text-[var(--ink-muted)]">Loading…</span>
        </div>
      </div>
    );
  }

  const isAllowed =
    role !== null && allowedRoles.length > 0 && allowedRoles.includes(role);

  if (!isAllowed) {
    return (
      <div
        className="flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]"
        role="status"
        aria-label="Redirecting"
      >
        <div className="flex flex-1 items-center justify-center">
          <span className="text-[var(--ink-muted)]">Redirecting…</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
