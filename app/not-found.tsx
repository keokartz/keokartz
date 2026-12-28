
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />

      <main className="flex min-h-[75vh] items-center justify-center bg-white px-6 py-20">
        <div className="w-full max-w-xl text-center">
          <h1 className="font-[var(--font-sora)] text-8xl font-extrabold text-[#0B2545] sm:text-9xl">
            404
          </h1>

          <h2 className="mt-6 font-[var(--font-sora)] text-2xl font-bold text-[#0B2545] sm:text-3xl">
            Page Not Found
          </h2>

          <p className="mt-4 text-base leading-7 text-gray-600">
            Sorry, we couldn't find the page you're looking for. It may have
            been removed or the URL might be incorrect.
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex items-center justify-center rounded-md bg-[#FF7A00] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#e66d00]"
          >
            Back to Home
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
