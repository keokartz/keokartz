
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import AddMachineryForm from "./AddMachineryForm";

export const metadata = {
  title: "Add Machinery | Keo Kartz Admin",
  robots: {
    index: false,
    follow: false,
  },
};

async function AddMachineryContent() {
const admin = await requireAdmin();

if (!admin) {
  redirect("/admin/login");
}

  return <AddMachineryForm />;
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <div className="text-sm font-medium text-slate-500">
        Loading machinery form...
      </div>
    </div>
  );
}

export default function AddMachineryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AddMachineryContent />
    </Suspense>
  );
}
