import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: "Admin Dashboard | Keo Kartz",
  robots: {
    index: false,
    follow: false,
  },
};

function ArrowRight() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M5 12H19M12 5L19 12L12 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function DashboardContent() {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell email={admin.email}>
      <div className="mx-auto w-full max-w-[1200px]">
        <div>
          <h1 className="font-montserrat text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            Welcome back
          </h1>

          <p className="mt-2 max-w-xl font-body text-sm leading-6 text-[#64748B]">
            Manage your machinery inventory and website listings from here.
          </p>
        </div>

        {/* Machinery Management */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-[0_4px_24px_rgba(11,37,69,0.045)]">
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#0B2545] text-white">
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 20V9L12 4L20 9V20H4Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9 20V14H15V20M8 10H8.01M12 10H12.01M16 10H16.01"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div>
                  <p className="font-body text-xs font-semibold uppercase tracking-[0.12em] text-[#FF7A00]">
                    Machinery Management
                  </p>

                  <h2 className="mt-2 font-montserrat text-xl font-bold text-[#0B2545] sm:text-2xl">
                    Manage Your Machinery
                  </h2>

                  <p className="mt-2 max-w-lg font-body text-sm leading-6 text-[#64748B]">
                    Add new machinery, update existing product details, and
                    manage the listings displayed on your website.
                  </p>
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href="/admin/dashboard/manage-machinery"
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#0B2545] px-5 font-montserrat text-xs font-bold text-[#0B2545] transition-colors duration-200 hover:bg-[#0B2545] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545] focus-visible:ring-offset-2"
                >
                  Manage Machinery
                  <ArrowRight />
                </a>

                <a
                  href="/admin/dashboard/add-machinery"
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-5 font-montserrat text-xs font-bold text-white transition-colors duration-200 hover:bg-[#E96E00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2"
                >
                  Add Machinery
                  <ArrowRight />
                </a>
              </div>
            </div>
          </div>

          <div className="h-1 w-full bg-gradient-to-r from-[#0B2545] via-[#2563EB] to-[#FF7A00]" />
        </section>
      </div>
    </AdminShell>
  );
}

function DashboardLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="h-8 w-48 rounded bg-[#E5EAF0]" />
        <div className="mt-3 h-4 w-full max-w-md rounded bg-[#E5EAF0]" />

        <div className="mt-8 h-52 rounded-2xl border border-[#E5EAF0] bg-white sm:h-44" />
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}