
import type { ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

type AdminShellProps = {
  email: string;
  children: ReactNode;
};

export default function AdminShell({
  email,
  children,
}: AdminShellProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminHeader email={email} />

        <main className="px-5 py-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
