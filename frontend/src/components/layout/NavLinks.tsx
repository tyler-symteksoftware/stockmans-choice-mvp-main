"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { NavigationItem } from "@/lib/navigation";
import { isNavigationItemActive } from "@/lib/navigation";
import { header } from "@/styles/tokens";

export interface NavLinksProps {
  items: NavigationItem[];
  pathname: string;
  onLogin: () => void;
  onLogout: () => void;
  orientation?: "desktop" | "mobile";
  onNavigate?: () => void;
}

export function NavLinks({
  items,
  pathname,
  onLogin,
  onLogout,
  orientation = "desktop",
  onNavigate,
}: NavLinksProps) {
  const itemClassName =
    orientation === "mobile" ? header.mobileMenuItem : header.navButton;
  const activeClassName =
    orientation === "mobile"
      ? header.mobileMenuItemActive
      : header.navButtonActive;

  return (
    <>
      {items.map((item) => {
        const isActive = isNavigationItemActive(item, pathname);

        if (item.href) {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={cn(itemClassName, isActive && activeClassName)}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.action === "login") {
                onLogin();
              } else {
                onLogout();
              }
              onNavigate?.();
            }}
            className={itemClassName}
          >
            {item.label}
          </button>
        );
      })}
    </>
  );
}
