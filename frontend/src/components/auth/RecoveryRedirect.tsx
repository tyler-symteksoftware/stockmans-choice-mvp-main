"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * When the user lands with a recovery token in the URL hash (e.g. Supabase sent them
 * to Site URL "/" instead of redirect_to), redirect to /reset-password with the same
 * hash so the reset page can read the token. Uses window.location.replace so the hash
 * is preserved (Next.js router may not keep it).
 */
export function RecoveryRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (!hash || !hash.includes("type=recovery")) return;
    if (pathname === "/reset-password") return;
    window.location.replace(`/reset-password${hash}`);
  }, [pathname]);

  return null;
}
