
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import ChangePasswordForm from "./ChangePasswordForm";

export const metadata = {
  title: "Change Password | Keo Kartz Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function ChangePasswordContent() {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell email={admin.email}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="font-body text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A00]">
            Account Security
          </p>

          <h1 className="mt-2 font-montserrat text-2xl font-bold text-[#0B2545] sm:text-3xl">
            Change Password
          </h1>

          <p className="mt-2 max-w-xl font-body text-sm leading-6 text-[#64748B]">
            Update your administrator password to keep your Keo Kartz
            account secure.
          </p>
        </div>

        <ChangePasswordForm />
      </div>
    </AdminShell>
  );
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <p className="font-body text-sm font-medium text-slate-500">
        Loading account settings...
      </p>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ChangePasswordContent />
    </Suspense>
  );
}
