"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import { getNavigationItems, getNavbarTitle } from "@/lib/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { header } from "@/styles/tokens";
import { NavLinks } from "./NavLinks";
import { MobileNavMenu } from "./MobileNavMenu";

export function Navbar() {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const { openLoginModal, openLogoutConfirm } = useAuthModal();
  const items = getNavigationItems(role);
  const title = getNavbarTitle(user);
  const useMobileMenu = items.length > 1;

  return (
    <div className="sticky top-0 z-10">
      <div className={header.goldStrip} aria-hidden />
      <header className={cn("shrink-0", header.bar)}>
        <div className={header.inner}>
          <Link href={ROUTES.home} className={header.brandLink}>
            <Image
              src="/Corner Gold.png"
              alt="Stockmans Choice Auction"
              width={160}
              height={52}
              className="h-12 w-auto shrink-0"
            />
            {user && <span className={cn(header.brandTitle, "ml-4 font-bold")}>{user.displayName}</span>}
          </Link>

          <div className={header.navShell}>
            <nav className={header.nav} aria-label="Primary navigation">
              <NavLinks
                items={items}
                pathname={pathname}
                onLogin={() => openLoginModal()}
                onLogout={openLogoutConfirm}
              />
            </nav>

            <a
              href="https://www.stockmanschoiceauction.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center ml-4 text-sm font-medium text-[var(--ink)] hover:text-[var(--primary)] transition-colors"
            >
              Stockmans Choice
            </a>

            <div className="flex items-center justify-end md:hidden">
              {useMobileMenu ? (
                <MobileNavMenu
                  items={items}
                  pathname={pathname}
                  onLogin={() => openLoginModal()}
                  onLogout={openLogoutConfirm}
                />
              ) : (
                <NavLinks
                  items={items}
                  pathname={pathname}
                  onLogin={() => openLoginModal()}
                  onLogout={openLogoutConfirm}
                />
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
