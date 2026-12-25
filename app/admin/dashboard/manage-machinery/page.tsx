
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import ManageMachinery from "./ManageMachinery";

export const metadata = {
  title: "Manage Machinery | Keo Kartz Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function ManageMachineryContent() {
const admin = await requireAdmin();

if (!admin) {
  redirect("/admin/login");
}

  return <ManageMachinery />;
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <p className="text-sm text-slate-500">Loading machinery...</p>
    </div>
  );
}

export default function ManageMachineryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ManageMachineryContent />
    </Suspense>
  );
}
