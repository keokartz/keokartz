
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  KeyRound,
  ArrowUpRight,
  Package,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Machinery",
    href: "/admin/dashboard/manage-machinery",
    icon: Package,
  },
  {
    label: "Add Machinery",
    href: "/admin/dashboard/add-machinery",
    icon: PlusCircle,
  },
  {
    label: "Change Password",
    href: "/admin/dashboard/change-password",
    icon: KeyRound,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#E5EAF0] bg-white lg:min-h-screen lg:w-[255px] lg:border-b-0 lg:border-r">
      {/* Brand */}
      <div className="border-b border-[#EEF1F4] px-6 py-5">
        <Link
          href="/"
          aria-label="Keo Kartz home"
          className="inline-block cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2"
        >
          <span className="font-signord text-[22px] font-normal tracking-normal text-[#0B2545]">
            Keo <span className="text-[#FF7A00]">Kartz</span>
          </span>
        </Link>

        <p className="mt-1 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
          Administration
        </p>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:gap-1 lg:overflow-x-visible lg:p-4"
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 cursor-pointer items-center gap-3 rounded-lg px-4 py-3 font-body text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 ${
                active
                  ? "bg-[#0B2545] text-white shadow-sm"
                  : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0B2545]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Website link */}
      <div className="hidden border-t border-[#EEF1F4] p-5 lg:block">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex cursor-pointer items-center justify-between rounded-sm font-body text-xs font-medium text-[#64748B] transition-colors duration-200 hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2"
        >
          View Website
          <ArrowUpRight size={15} strokeWidth={2} />
        </Link>
      </div>
    </aside>
  );
}
