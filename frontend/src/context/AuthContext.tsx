"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  loginWithPassword,
  refreshSession,
  logout as apiLogout,
} from "@/lib/api/auth";
import { getProfile } from "@/lib/api/profiles";
import {
  setAccessToken,
  setRefreshToken,
  getRefreshToken,
  clearTokens,
} from "@/lib/api/client";
import type { Profile } from "@/lib/api/profiles";
import type { AuthTokenResponse } from "@/lib/api/auth";

export type AuthRole = "admin" | "bidder";

function buildAuthUser(
  tokenData: AuthTokenResponse,
  profile: Profile | null
): AuthUser {
  const role = (profile?.role === "admin" ? "admin" : "bidder") as AuthRole;
  return {
    id: tokenData.user.id,
    email: tokenData.user.email,
    role,
    displayName: profile?.displayName ?? tokenData.user.email,
    ...(profile &&
      role === "bidder" && {
        bidderNumber: profile.bidderNumber,
        phone: profile.phone ?? null,
      }),
  };
}

export interface AuthUser {
  id: string;
  email: string;
  role: AuthRole;
  displayName: string;
  /** Set when role is bidder; used for placeBid API. */
  bidderNumber?: number;
  /** Profile phone (digits); set when role is bidder. */
  phone?: string | null;
}

export type AuthState = {
  user: AuthUser | null;
  role: AuthRole | null;
  isLoading: boolean;
};

export type LoginResult =
  | { success: true; user: AuthUser }
  | { success: false; error: string };

export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  isAuthenticated: boolean;
  /** Re-fetch session + profile (e.g. after updating email or phone). */
  refreshUser: () => Promise<void>;
}

const initialState: AuthState = {
  user: null,
  role: null,
  isLoading: true,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState);

  // Restore session on mount from stored refresh token
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const storedRefreshToken = getRefreshToken();
      if (!storedRefreshToken) {
        setState({ user: null, role: null, isLoading: false });
        return;
      }

      try {
        const tokenData = await refreshSession(storedRefreshToken);
        setAccessToken(tokenData.access_token);
        setRefreshToken(tokenData.refresh_token);

        const profile = await getProfile(tokenData.user.id);
        const nextRole = (profile?.role === "admin" ? "admin" : "bidder") as AuthRole;

        if (!cancelled) {
          setState({
            user: buildAuthUser(tokenData, profile),
            role: nextRole,
            isLoading: false,
          });
        }
      } catch {
        clearTokens();
        if (!cancelled) {
          setState({ user: null, role: null, isLoading: false });
        }
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      setState((prev) => ({ ...prev, isLoading: true }));

      try {
        const tokenData = await loginWithPassword(email, password);
        setAccessToken(tokenData.access_token);
        setRefreshToken(tokenData.refresh_token);

        const profile = await getProfile(tokenData.user.id);
        const nextRole = (profile?.role === "admin" ? "admin" : "bidder") as AuthRole;

        const user = buildAuthUser(tokenData, profile);

        setState({ user, role: nextRole, isLoading: false });
        return { success: true, user };
      } catch (err: unknown) {
        setState((prev) => ({ ...prev, isLoading: false }));
        const message =
          (err as { response?: { data?: { error_description?: string } } })
            ?.response?.data?.error_description ?? "Invalid email or password.";
        return { success: false, error: message };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // Ignore logout API errors — clear local state regardless
    }
    clearTokens();
    setState({ user: null, role: null, isLoading: false });
  }, []);

  const refreshUser = useCallback(async () => {
    const storedRefreshToken = getRefreshToken();
    if (!storedRefreshToken) return;
    try {
      const tokenData = await refreshSession(storedRefreshToken);
      setAccessToken(tokenData.access_token);
      setRefreshToken(tokenData.refresh_token);
      const profile = await getProfile(tokenData.user.id);
      const role = (profile?.role === "admin" ? "admin" : "bidder") as AuthRole;
      setState({
        user: buildAuthUser(tokenData, profile),
        role,
        isLoading: false,
      });
    } catch {
      // Leave existing session; caller may show an error
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      logout,
      refreshUser,
      isAuthenticated: state.user !== null,
    }),
    [state, login, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
