"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { NavigationItem } from "@/lib/navigation";
import { header } from "@/styles/tokens";
import { NavLinks } from "./NavLinks";

export interface MobileNavMenuProps {
  items: NavigationItem[];
  pathname: string;
  onLogin: () => void;
  onLogout: () => void;
}

export function MobileNavMenu({
  items,
  pathname,
  onLogin,
  onLogout,
}: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMenu]);

  return (
    <div ref={containerRef} className="relative md:hidden">
      <button
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        className={header.mobileMenuButton}
      >
        <span className="sr-only">Menu</span>
        <span className="flex h-5 w-5 flex-col justify-center gap-1.5">
          <span
            className={cn(
              "block h-0.5 w-5 rounded-none bg-current transition-transform duration-200",
              open && "translate-y-2 rotate-45"
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-5 rounded-none bg-current transition-opacity duration-200",
              open && "opacity-0"
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-5 rounded-none bg-current transition-transform duration-200",
              open && "-translate-y-2 -rotate-45"
            )}
          />
        </span>
      </button>

      <div
        id={menuId}
        className={cn(
          header.mobileMenuPanel,
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        <div className={header.mobileMenuList}>
          <NavLinks
            items={items}
            pathname={pathname}
            onLogin={onLogin}
            onLogout={onLogout}
            orientation="mobile"
            onNavigate={closeMenu}
          />
        </div>
      </div>
    </div>
  );
}
