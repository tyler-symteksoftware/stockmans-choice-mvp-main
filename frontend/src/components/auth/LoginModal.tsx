"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AuthUser } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui";
import { Input } from "@/components/ui";
import { typography } from "@/styles/tokens";
import { resetPassword as apiResetPassword } from "@/lib/api/auth";

const SUCCESS_AUTO_CLOSE_MS = 1500;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

type ModalView = "login" | "forgotPassword";

export interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  /** Called when modal is fully closed after a successful login (with the logged-in user). Use to e.g. open BidModal only for bidders. */
  onSuccess?: (user: AuthUser) => void;
  /** Called when modal closes after success, before onClose. Lets provider schedule callback after modal is gone. */
  onCloseAfterSuccess?: (user: AuthUser) => void;
}

export function LoginModal({
  open,
  onClose,
  onSuccess,
  onCloseAfterSuccess,
}: LoginModalProps) {
  const { login } = useAuth();
  const [modalView, setModalView] = useState<ModalView>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const successUserRef = useRef<AuthUser | null>(null);
  const forgotEmailRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
    setEmail("");
    setPassword("");
    setError(null);
    setSuccess(false);
    setForgotSuccess(false);
    setModalView("login");
    successUserRef.current = null;
    setIsSubmitting(false);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [onClose, resetForm]);

  // Focus email input when switching to forgot password view
  useEffect(() => {
    if (open && modalView === "forgotPassword") {
      const t = setTimeout(() => forgotEmailRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [open, modalView]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setIsSubmitting(true);
      const result = await login(email.trim(), password);
      if (result.success) {
        successUserRef.current = result.user;
        setSuccess(true);
        setTimeout(() => {
          const user = successUserRef.current;
          if (user) {
            onCloseAfterSuccess?.(user);
          }
          handleClose();
        }, SUCCESS_AUTO_CLOSE_MS);
      } else {
        setError(result.error);
        setIsSubmitting(false);
      }
    },
    [email, password, login, onCloseAfterSuccess, handleClose]
  );

  const handleForgotSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = email.trim();
      if (!isValidEmail(trimmed)) {
        setError("Please enter a valid email address.");
        return;
      }
      setError(null);
      setIsSubmitting(true);
      try {
        await apiResetPassword(trimmed);
        setForgotSuccess(true);
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [email]
  );

  const showSuccess = success && open;
  const isLoginView = modalView === "login";

  const title =
    showSuccess
      ? "Welcome back"
      : forgotSuccess
        ? "Check your email"
        : isLoginView
          ? "Sign in"
          : "Forgot password";
  const description =
    showSuccess
      ? "You have been signed in successfully."
      : forgotSuccess
        ? "If an account exists for that email, we've sent a reset link."
        : isLoginView
          ? "Enter your credentials to continue."
          : "Enter your email and we'll send you a link to reset your password.";
  const footer =
    !showSuccess && !forgotSuccess ? (
      <>
        <Button type="button" variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        {isLoginView ? (
          <Button
            type="submit"
            form="login-form"
            disabled={isSubmitting}
            isLoading={isSubmitting}
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        ) : (
          <Button
            type="submit"
            form="forgot-form"
            disabled={isSubmitting}
            isLoading={isSubmitting}
          >
            {isSubmitting ? "Sending…" : "Send Reset Link"}
          </Button>
        )}
      </>
    ) : null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      footer={footer}
    >
      {showSuccess ? (
        <p className={typography.bodyMuted}>Redirecting…</p>
      ) : forgotSuccess ? (
        <p className={typography.bodyMuted}>
          You can close this and check your inbox. Use the link in the email to set a new password.
        </p>
      ) : isLoginView ? (
        <form
          id="login-form"
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            placeholder="you@stockmanscorner.com"
            required
            disabled={isSubmitting}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={isSubmitting}
          />
          <div>
            <button
              type="button"
              onClick={() => setModalView("forgotPassword")}
              className={typography.link}
            >
              Forgot Password?
            </button>
          </div>
          {error && (
            <p className={typography.error} role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <div>
            <button
              type="button"
              onClick={() => {
                setModalView("login");
                setError(null);
              }}
              className={typography.linkMuted}
            >
              ← Back to sign in
            </button>
          </div>
          <form
            id="forgot-form"
            onSubmit={handleForgotSubmit}
            className="space-y-4"
          >
            <Input
              ref={forgotEmailRef}
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="you@stockmanscorner.com"
              required
              disabled={isSubmitting}
            />
            {error && (
              <p className={typography.error} role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      )}
    </Modal>
  );
}
