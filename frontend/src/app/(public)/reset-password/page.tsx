"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { setAccessToken, setRefreshToken } from "@/lib/api/client";
import { updatePassword } from "@/lib/api/auth";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui";
import { typography, layout } from "@/styles/tokens";

function parseHashParams(hash: string): Record<string, string> {
  const trimmed = hash.startsWith("#") ? hash.slice(1) : hash;
  const params: Record<string, string> = {};
  new URLSearchParams(trimmed).forEach((value, key) => {
    params[key] = value;
  });
  return params;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  /** null = not yet checked, true = token found and set, false = no token in URL */
  const [tokenReady, setTokenReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    const params = parseHashParams(hash);
    const accessToken = params.access_token;
    const refreshToken = params.refresh_token;
    if (accessToken) {
      setAccessToken(accessToken);
      if (refreshToken) setRefreshToken(refreshToken);
      setTokenReady(true);
      // Clean URL: remove tokens from address bar
      window.history.replaceState({}, document.title, "/reset-password");
    } else {
      setTokenReady(false);
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setIsSubmitting(true);
      try {
        await updatePassword(password);
        setSuccess(true);
        setTimeout(() => router.push("/"), 2000);
      } catch (err: unknown) {
        const res = (err as { response?: { data?: { msg?: string; message?: string; error_description?: string }; status?: number } })?.response;
        const msg = res?.data?.msg ?? res?.data?.message ?? res?.data?.error_description;
        setError(
          typeof msg === "string" && msg.length > 0 && msg.length < 200
            ? msg
            : "Something went wrong. Please try again or use a new reset link."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [password, confirmPassword, router]
  );

  const pageWrap = "flex min-h-0 flex-1 flex-col bg-[var(--background-warm)]";

  if (tokenReady === null) {
    return (
      <div className={pageWrap}>
        <div className={`min-h-[40vh] ${layout.container} flex flex-col items-center justify-center py-12`}>
          <p className={typography.bodyMuted}>Checking link…</p>
        </div>
      </div>
    );
  }

  if (tokenReady === false) {
    return (
      <div className={pageWrap}>
        <div className={`min-h-[40vh] ${layout.container} flex flex-col items-center justify-center gap-4 py-12`}>
        <h1 className={typography.pageTitle}>Invalid or expired link</h1>
        <p className={typography.bodyMuted}>
          This reset link is invalid or has expired. Please request a new password reset.
        </p>
        <Link href="/" className={typography.link}>
          Return to home
        </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className={pageWrap}>
        <div className={`min-h-[40vh] ${layout.container} flex flex-col items-center justify-center gap-4 py-12`}>
        <h1 className={typography.pageTitle}>Password updated successfully</h1>
        <p className={typography.bodyMuted}>
          Your password has been reset. Redirecting you to the home page…
        </p>
        </div>
      </div>
    );
  }

  return (
    <div className={pageWrap}>
    <div className={`min-h-[40vh] ${layout.container} flex flex-col items-center py-12`}>
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h1 className={typography.pageTitle}>Set new password</h1>
          <h2 className={typography.pageSubtitle}>
            Enter your new password below.
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            placeholder="••••••••"
            required
            minLength={6}
            disabled={isSubmitting}
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError(null);
            }}
            placeholder="••••••••"
            required
            minLength={6}
            disabled={isSubmitting}
          />
          {error && (
            <p className={typography.error} role="alert">
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={isSubmitting}
            isLoading={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Updating…" : "Update password"}
          </Button>
        </form>
        <p className="text-center">
          <Link href="/" className={typography.linkMuted}>
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
    </div>
  );
}
