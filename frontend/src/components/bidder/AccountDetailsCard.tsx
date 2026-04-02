"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AuthUser } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import { Button, Input } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { updatePassword, updateUserEmail } from "@/lib/api/auth";
import { updateProfile } from "@/lib/api/profiles";
import {
  formatUsPhoneDisplay,
  normalizeUsPhoneDigits,
  toBidderNumberString,
} from "@/lib/utils/format";
import { typography } from "@/styles/tokens";
import { formLabel } from "@/styles/uiVariants";
import { cn } from "@/lib/utils/cn";

const MIN_PASSWORD_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AccountDetailsCardProps {
  user: AuthUser;
}

export function AccountDetailsCard({ user }: AccountDetailsCardProps) {
  const { refreshUser } = useAuth();
  const [editingEmail, setEditingEmail] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [draftEmail, setDraftEmail] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const [emailFieldError, setEmailFieldError] = useState<string | null>(null);
  const [phoneFieldError, setPhoneFieldError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [emailConfirmOpen, setEmailConfirmOpen] = useState(false);
  const [phoneConfirmOpen, setPhoneConfirmOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [pendingPhoneDigits, setPendingPhoneDigits] = useState<string | null>(
    null
  );

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const currentPasswordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showChangePassword) currentPasswordRef.current?.focus();
  }, [showChangePassword]);

  useEffect(() => {
    if (!editingEmail) {
      setDraftEmail(user.email ?? "");
      setEmailFieldError(null);
    }
    if (!editingPhone) {
      setDraftPhone(formatUsPhoneDisplay(user.phone ?? "") || "");
      setPhoneFieldError(null);
    }
  }, [user.email, user.phone, editingEmail, editingPhone]);

  const beginEditEmail = useCallback(() => {
    setEditingPhone(false);
    setEditingEmail(true);
    setDraftEmail(user.email ?? "");
    setEmailFieldError(null);
    setContactSuccess(null);
  }, [user.email]);

  const cancelEditEmail = useCallback(() => {
    setEditingEmail(false);
    setDraftEmail(user.email ?? "");
    setEmailFieldError(null);
  }, [user.email]);

  const beginEditPhone = useCallback(() => {
    setEditingEmail(false);
    setEditingPhone(true);
    setDraftPhone(formatUsPhoneDisplay(user.phone ?? "") || "");
    setPhoneFieldError(null);
    setContactSuccess(null);
  }, [user.phone]);

  const cancelEditPhone = useCallback(() => {
    setEditingPhone(false);
    setDraftPhone(formatUsPhoneDisplay(user.phone ?? "") || "");
    setPhoneFieldError(null);
  }, [user.phone]);

  const onEmailUpdateClick = useCallback(() => {
    setEmailFieldError(null);
    const trimmed = draftEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailFieldError("Please enter a valid email address.");
      return;
    }
    const current = (user.email ?? "").trim().toLowerCase();
    if (trimmed === current) {
      setEditingEmail(false);
      return;
    }
    setPendingEmail(trimmed);
    setEmailConfirmOpen(true);
  }, [draftEmail, user.email]);

  const onPhoneUpdateClick = useCallback(() => {
    setPhoneFieldError(null);
    const digits = normalizeUsPhoneDigits(draftPhone);
    if (digits.length > 0 && digits.length < 10) {
      setPhoneFieldError("Phone number must include at least 10 digits.");
      return;
    }
    const currentDigits = normalizeUsPhoneDigits(user.phone ?? "");
    if (digits === currentDigits) {
      setEditingPhone(false);
      return;
    }
    setPendingPhoneDigits(digits.length > 0 ? digits : "");
    setPhoneConfirmOpen(true);
  }, [draftPhone, user.phone]);

  const applyEmailChange = useCallback(async () => {
    const next = pendingEmail;
    if (!next || user.role !== "bidder") return;
    setEmailConfirmOpen(false);
    setPendingEmail(null);
    setContactSubmitting(true);
    setContactSuccess(null);
    try {
      await updateUserEmail(next);
      await updateProfile(user.id, { email: next });
      await refreshUser();
      setEditingEmail(false);
      setContactSuccess("Email update started. Check your new inbox to confirm.");
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { msg?: string; message?: string; error_description?: string } } })?.response;
      const msg =
        res?.data?.msg ??
        res?.data?.message ??
        res?.data?.error_description;
      setEmailFieldError(
        typeof msg === "string" && msg.length > 0 && msg.length < 200
          ? msg
          : "Failed to update email. Please try again."
      );
    } finally {
      setContactSubmitting(false);
    }
  }, [pendingEmail, user, refreshUser]);

  const applyPhoneChange = useCallback(async () => {
    if (pendingPhoneDigits === null || user.role !== "bidder") return;
    const phoneValue =
      pendingPhoneDigits.length > 0 ? pendingPhoneDigits : null;
    setPhoneConfirmOpen(false);
    setPendingPhoneDigits(null);
    setContactSubmitting(true);
    setContactSuccess(null);
    try {
      await updateProfile(user.id, { phone: phoneValue });
      await refreshUser();
      setEditingPhone(false);
      setContactSuccess("Phone number updated.");
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { message?: string } } })?.response;
      const msg = res?.data?.message;
      setPhoneFieldError(
        typeof msg === "string" && msg.length > 0 && msg.length < 200
          ? msg
          : "Failed to update phone. Please try again."
      );
    } finally {
      setContactSubmitting(false);
    }
  }, [pendingPhoneDigits, user, refreshUser]);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setSuccess(false);

      if (newPassword.length < MIN_PASSWORD_LENGTH) {
        setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New password and confirmation do not match.");
        return;
      }

      setIsSubmitting(true);
      try {
        await updatePassword(newPassword);
        setSuccess(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (err: unknown) {
        const res = (err as { response?: { data?: { msg?: string; message?: string; error_description?: string } } })?.response;
        const msg = res?.data?.msg ?? res?.data?.message ?? res?.data?.error_description;
        setError(
          typeof msg === "string" && msg.length > 0 && msg.length < 200
            ? msg
            : "Failed to update password. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [newPassword, confirmPassword]
  );

  const passwordType = showPasswords ? "text" : "password";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Read-only account info */}
        <div className="grid gap-3 sm:grid-cols-1">
          <div>
            <span className={cn(formLabel, "text-[var(--ink-muted)]")}>Full Name</span>
            <p className={typography.body}>{user.displayName || "—"}</p>
          </div>
          {user.role === "bidder" ? (
            <div className="space-y-5">
              <div>
                <span className={cn(formLabel, "text-[var(--ink-muted)]")}>
                  Email
                </span>
                {!editingEmail ? (
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                    <p className={cn(typography.body, "min-w-0 break-all")}>
                      {user.email || "—"}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0 bg-white"
                      onClick={beginEditEmail}
                      disabled={contactSubmitting}
                    >
                      Update email
                    </Button>
                  </div>
                ) : (
                  <div className="mt-1 space-y-2">
                    <div className="flex flex-wrap items-end gap-2">
                      <div className="min-w-[min(100%,16rem)] flex-1">
                        <Input
                          id="account-email-edit"
                          type="email"
                          autoComplete="email"
                          value={draftEmail}
                          onChange={(e) => {
                            setDraftEmail(e.target.value);
                            setEmailFieldError(null);
                            setContactSuccess(null);
                          }}
                          disabled={contactSubmitting}
                          error={emailFieldError ?? undefined}
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={contactSubmitting}
                        isLoading={contactSubmitting}
                        onClick={onEmailUpdateClick}
                      >
                        Update
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={contactSubmitting}
                        onClick={cancelEditEmail}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <span className={cn(formLabel, "text-[var(--ink-muted)]")}>
                  Phone
                </span>
                {!editingPhone ? (
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                    <p className={typography.body}>
                      {formatUsPhoneDisplay(user.phone) || "—"}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0 bg-white"
                      onClick={beginEditPhone}
                      disabled={contactSubmitting}
                    >
                      Update phone number
                    </Button>
                  </div>
                ) : (
                  <div className="mt-1 space-y-2">
                    <div className="flex flex-wrap items-end gap-2">
                      <div className="min-w-[min(100%,16rem)] flex-1">
                        <Input
                          id="account-phone-edit"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={draftPhone}
                          onChange={(e) => {
                            setDraftPhone(e.target.value);
                            setPhoneFieldError(null);
                            setContactSuccess(null);
                          }}
                          placeholder="(555) 555-5555"
                          disabled={contactSubmitting}
                          error={phoneFieldError ?? undefined}
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={contactSubmitting}
                        isLoading={contactSubmitting}
                        onClick={onPhoneUpdateClick}
                      >
                        Update
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={contactSubmitting}
                        onClick={cancelEditPhone}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {contactSuccess && (
                <p className="text-sm text-green-600" role="status">
                  {contactSuccess}
                </p>
              )}
            </div>
          ) : (
            <div>
              <span className={cn(formLabel, "text-[var(--ink-muted)]")}>Email</span>
              <p className={typography.body}>{user.email || "—"}</p>
            </div>
          )}
          <div>
            <span className={cn(formLabel, "text-[var(--ink-muted)]")}>Bidder Number</span>
            <p className={typography.body}>
              {user.bidderNumber != null ? toBidderNumberString(user.bidderNumber) : "—"}
            </p>
          </div>
        </div>

        {/* Change Password */}
        <div className="border-t border-[var(--border)] pt-6">
          {!showChangePassword ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowChangePassword(true)}
            >
              Change password
            </Button>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h4 className={typography.label}>Change Password</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowChangePassword(false);
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    clearMessages();
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  ref={currentPasswordRef}
                  label="Current Password"
                  type={passwordType}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    clearMessages();
                  }}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                />
                <Input
                  label="New Password"
                  type={passwordType}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    clearMessages();
                  }}
                  placeholder="••••••••"
                  minLength={MIN_PASSWORD_LENGTH}
                  disabled={isSubmitting}
                />
                <Input
                  label="Confirm New Password"
                  type={passwordType}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearMessages();
                  }}
                  placeholder="••••••••"
                  minLength={MIN_PASSWORD_LENGTH}
                  disabled={isSubmitting}
                />
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-muted)]">
                    <input
                      type="checkbox"
                      checked={showPasswords}
                      onChange={(e) => setShowPasswords(e.target.checked)}
                      className="rounded-none border-[var(--border)]"
                    />
                    Show passwords
                  </label>
                  <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting}>
                    {isSubmitting ? "Updating…" : "Update Password"}
                  </Button>
                </div>
                {error && (
                  <p className={typography.error} role="alert">
                    {error}
                  </p>
                )}
                {success && (
                  <p className="text-sm text-green-600" role="status">
                    Password updated successfully.
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {user.role === "bidder" && (
          <>
            <ConfirmDialog
              open={emailConfirmOpen}
              title="Confirm email change?"
              message={
                <>
                  A confirmation email will be sent to{" "}
                  <strong>{pendingEmail}</strong>. You must open that message
                  and confirm before your login email changes. Continue?
                </>
              }
              confirmLabel="Send confirmation"
              cancelLabel="Cancel"
              confirmDisabled={contactSubmitting}
              onConfirm={applyEmailChange}
              onCancel={() => {
                setEmailConfirmOpen(false);
                setPendingEmail(null);
              }}
            />
            <ConfirmDialog
              open={phoneConfirmOpen}
              title="Update phone number?"
              message={
                pendingPhoneDigits && pendingPhoneDigits.length > 0 ? (
                  <>
                    Save{" "}
                    <strong>{formatUsPhoneDisplay(pendingPhoneDigits)}</strong> as
                    your contact phone?
                  </>
                ) : (
                  "Remove the phone number from your account?"
                )
              }
              confirmLabel="Update"
              cancelLabel="Cancel"
              confirmDisabled={contactSubmitting}
              onConfirm={applyPhoneChange}
              onCancel={() => {
                setPhoneConfirmOpen(false);
                setPendingPhoneDigits(null);
              }}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
