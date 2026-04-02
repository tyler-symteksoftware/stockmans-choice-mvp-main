"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { AuthUser } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ROUTES } from "@/lib/constants/routes";

const PENDING_ACTION_DELAY_MS = 350;

export interface AuthModalContextValue {
  /** Open login modal. If onSuccess is provided, it is called after modal is closed and only with the logged-in user (e.g. to open Bid modal only for bidders). */
  openLoginModal: (onSuccess?: (user: AuthUser) => void) => void;
  openLogoutConfirm: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<
    ((user: AuthUser) => void) | null
  >(null);
  const pendingUserRef = useRef<AuthUser | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const openLoginModal = useCallback((onSuccess?: (user: AuthUser) => void) => {
    setOnLoginSuccess(() => onSuccess ?? null);
    pendingUserRef.current = null;
    setLoginOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginOpen(false);
    if (!pendingUserRef.current) {
      setOnLoginSuccess(null);
    }
  }, []);

  const handleCloseAfterSuccess = useCallback((user: AuthUser) => {
    pendingUserRef.current = user;
    setLoginOpen(false);
  }, []);

  useEffect(() => {
    if (loginOpen) return;
    const user = pendingUserRef.current;
    const cb = onLoginSuccess;
    if (!user || !cb) return;
    const id = setTimeout(() => {
      cb(user);
      setOnLoginSuccess(null);
      pendingUserRef.current = null;
    }, PENDING_ACTION_DELAY_MS);
    return () => clearTimeout(id);
  }, [loginOpen, onLoginSuccess]);

  const openLogoutConfirm = useCallback(() => {
    setLogoutConfirmOpen(true);
  }, []);

  const handleLogoutConfirm = useCallback(() => {
    logout();
    if (pathname !== ROUTES.home) {
      router.push(ROUTES.home);
    }
    setLogoutConfirmOpen(false);
  }, [logout, pathname, router]);

  const handleLogoutCancel = useCallback(() => {
    setLogoutConfirmOpen(false);
  }, []);

  const value = useMemo<AuthModalContextValue>(
    () => ({
      openLoginModal,
      openLogoutConfirm,
    }),
    [openLoginModal, openLogoutConfirm]
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <LoginModal
        open={loginOpen}
        onClose={closeLoginModal}
        onSuccess={onLoginSuccess ?? undefined}
        onCloseAfterSuccess={handleCloseAfterSuccess}
      />
      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Log out?"
        message="Are you sure you want to sign out?"
        confirmLabel="Log out"
        cancelLabel="Cancel"
        variant="default"
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
      />
    </AuthModalContext.Provider>
  );
}

export function useAuthModal(): AuthModalContextValue {
  const ctx = useContext(AuthModalContext);
  if (ctx === null) {
    throw new Error("useAuthModal must be used within an AuthModalProvider");
  }
  return ctx;
}
