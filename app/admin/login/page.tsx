
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Admin Sign In | Keo Kartz",
  robots: {
    index: false,
    follow: false,
  },
};

async function LoginContent() {
  const admin = await getCurrentAdmin();

  if (admin) {
    redirect("/admin/dashboard");
  }

  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-5">
      <div className="h-64 w-full max-w-[440px] animate-pulse rounded-2xl border border-[#E5EAF0] bg-white" />
    </main>
  );
}
