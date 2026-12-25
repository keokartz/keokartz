
"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  toggleVisibility: () => void;
  placeholder: string;
  autoComplete: string;
};

const inputClass =
  "h-12 w-full rounded-lg border border-[#E2E8F0] bg-white px-4 pr-12 font-body text-sm text-[#0B2545] outline-none transition placeholder:text-[#94A3B8] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10";

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  toggleVisibility,
  placeholder,
  autoComplete,
}: PasswordFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block font-body text-xs font-semibold text-[#334155]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          maxLength={128}
          className={inputClass}
        />

        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm text-[#94A3B8] transition-colors hover:text-[#0B2545] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
        >
          {visible ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  function clearPasswordFields() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  }

  async function handleSubmit(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 128) {
      setError("Your new password cannot exceed 128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Your new password must be different from your current password."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      clearPasswordFields();

      setSuccess(
        "Password changed successfully. Redirecting to login..."
      );

      redirectTimer.current = setTimeout(() => {
        window.location.replace("/admin/login");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      clearPasswordFields();
      setLoading(false);
    }
  }

  return (
    <div className="w-full rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-[0_4px_18px_rgba(11,37,69,0.035)] sm:p-8 lg:p-9">
      {/* Header */}
      <div className="mb-7 flex items-start gap-4 border-b border-[#EEF1F4] pb-6">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#FF7A00]">
          <KeyRound size={22} strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="font-montserrat text-base font-bold text-[#0B2545] sm:text-lg">
            Update your password
          </h2>

          <p className="mt-1 font-body text-xs leading-5 text-[#64748B] sm:text-sm">
            Enter your current password and choose a new, strong password.
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        autoComplete="off"
      >
        <PasswordField
          id="current-password"
          label="Current Password"
          value={currentPassword}
          onChange={setCurrentPassword}
          visible={showCurrent}
          toggleVisibility={() => setShowCurrent((prev) => !prev)}
          placeholder="Enter your current password"
          autoComplete="current-password"
        />

        <PasswordField
          id="new-password"
          label="New Password"
          value={newPassword}
          onChange={setNewPassword}
          visible={showNew}
          toggleVisibility={() => setShowNew((prev) => !prev)}
          placeholder="Enter your new password"
          autoComplete="new-password"
        />

        <PasswordField
          id="confirm-password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          visible={showConfirm}
          toggleVisibility={() => setShowConfirm((prev) => !prev)}
          placeholder="Re-enter your new password"
          autoComplete="new-password"
        />

        {/* Password requirements */}
        <div className="rounded-lg border border-[#E5EAF0] bg-[#F8FAFC] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-[#2563EB]"
              strokeWidth={1.8}
            />

            <div>
              <p className="font-body text-xs font-bold text-[#0B2545]">
                Password requirements
              </p>

              <p className="mt-1 font-body text-xs leading-5 text-[#64748B]">
                Use at least 8 characters. A combination of uppercase and
                lowercase letters, numbers and symbols is recommended.
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-body text-xs leading-5 text-red-600"
          >
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-body text-xs leading-5 text-green-700"
          >
            {success}
          </div>
        )}

        {/* Submit */}
        <div className="flex flex-col gap-4 border-t border-[#EEF1F4] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-[11px] leading-5 text-[#94A3B8]">
            You will need to log in again after changing your password.
          </p>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B2545] px-6 font-body text-xs font-bold text-white transition-colors duration-200 hover:bg-[#14385F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
