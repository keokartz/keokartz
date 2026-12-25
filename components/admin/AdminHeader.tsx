
"use client";

import { useState } from "react";
import { LogOut, LoaderCircle } from "lucide-react";

type AdminHeaderProps = {
  email: string;
};

export default function AdminHeader({ email }: AdminHeaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      // Force a fresh page load after the server clears the session cookie.
      window.location.replace("/admin/login");
    } catch {
      setError("Logout failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <header className="relative flex min-h-[76px] items-center justify-between gap-3 border-b border-[#E5EAF0] bg-white px-4 sm:px-8">
      <div className="min-w-0">
        <p className="font-montserrat text-sm font-bold text-[#0B2545]">
          Administration
        </p>

        <p className="mt-1 hidden font-body text-[11px] text-[#94A3B8] sm:block">
          Manage your machinery listings
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <div className="hidden text-right sm:block">
          <p className="font-body text-[12px] font-semibold text-[#0B2545]">
            Administrator
          </p>

          <p className="mt-1 max-w-[220px] truncate font-body text-[11px] text-[#94A3B8]">
            {email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          aria-busy={loading}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E5EAF0] bg-white px-3 font-body text-xs font-semibold text-[#0B2545] transition-colors duration-200 hover:border-[#FF7A00] hover:bg-[#FFF7ED] hover:text-[#E96E00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
        >
          {loading ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <LogOut size={16} />
          )}

          <span>{loading ? "Signing out..." : "Logout"}</span>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="absolute right-4 top-full z-20 mt-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs text-red-600 shadow-md sm:right-8"
        >
          {error}
        </p>
      )}
    </header>
  );
}
