
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import EditMachineryForm from "./EditMachineryForm";

export const metadata = {
  title: "Edit Machinery | Keo Kartz Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function EditMachineryContent() {
const admin = await requireAdmin();

if (!admin) {
  redirect("/admin/login");
}

  return <EditMachineryForm />;
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <p className="text-sm text-slate-500">Loading machinery...</p>
    </div>
  );
}

export default function EditMachineryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EditMachineryContent />
    </Suspense>
  );
}
