
"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
} from "lucide-react";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function clearForm() {
    setEmail("");
    setPassword("");
    setShowPassword(false);
  }

  async function handleSubmit(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.message || "Unable to sign in. Please try again."
        );

        clearForm();
        return;
      }

      clearForm();

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError(
        "Something went wrong. Please check your connection."
      );

      clearForm();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8FAFC] px-5 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,37,69,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(11,37,69,0.045) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at center, black 10%, transparent 75%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <a
            href="/"
            aria-label="Keo Kartz home"
            className="inline-flex cursor-pointer items-center justify-center"
          >
            <span className="font-signord text-[34px] font-normal tracking-normal text-[#0B2545]">
              Keo <span className="text-[#FF7A00]">Kartz</span>
            </span>
          </a>

          <p className="mt-2 font-body text-[11px] font-medium uppercase tracking-[0.2em] text-[#64748B]">
            Industrial Machinery Solutions
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-[0_20px_60px_rgba(11,37,69,0.09)]">
          <div className="h-[4px] w-full bg-[#FF7A00]" />

          <div className="px-6 py-8 sm:px-9 sm:py-10">
            <div className="mb-8">
              <div className="mb-5 grid size-12 place-items-center rounded-xl bg-[#0B2545]/[0.06] text-[#0B2545]">
                <LockKeyhole size={21} strokeWidth={1.8} />
              </div>

              <p className="font-montserrat text-[11px] font-bold uppercase tracking-[0.17em] text-[#FF7A00]">
                Restricted Access
              </p>

              <h1 className="mt-2 font-montserrat text-2xl font-bold tracking-tight text-[#0B2545] sm:text-[28px]">
                Admin Login
              </h1>

              <p className="mt-2 font-body text-sm leading-6 text-[#64748B]">
                Sign in to access the admin dashboard.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              autoComplete="off"
            >
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block font-body text-[13px] font-semibold text-[#0B2545]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                  />

                  <input
                    id="admin-email"
                    name="admin-email"
                    type="email"
                    autoComplete="off"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your admin email"
                    className="h-[50px] w-full rounded-lg border border-[#DCE3EA] bg-white pl-11 pr-4 font-body text-sm text-[#0B2545] outline-none transition placeholder:text-[#9AA5B1] hover:border-[#AEBBC8] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block font-body text-[13px] font-semibold text-[#0B2545]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                  />

                  <input
                    id="admin-password"
                    name="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="off"
                    required
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-[50px] w-full rounded-lg border border-[#DCE3EA] bg-white pl-11 pr-12 font-body text-sm text-[#0B2545] outline-none transition placeholder:text-[#9AA5B1] hover:border-[#AEBBC8] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#64748B] transition hover:bg-[#F1F5F9] hover:text-[#0B2545] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00]"
                  >
                    {showPassword ? (
                      <Eye size={17} />
                    ) : (
                      <EyeOff size={17} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-body text-[13px] leading-5 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email.trim() || !password}
                className="flex h-[51px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-5 font-montserrat text-sm font-bold text-white shadow-[0_5px_14px_rgba(255,122,0,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#E96E00] hover:shadow-[0_8px_20px_rgba(255,122,0,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-7 border-t border-[#EEF1F4] pt-5 text-center">
              <p className="font-body text-[11px] leading-5 text-[#94A3B8]">
                For Admin only.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
