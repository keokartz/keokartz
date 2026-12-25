
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

// Machinery Categories
const categories = [
  {
    name: "Injection Moulding",
    href: "/machinery/injection-moulding",
  },
  {
    name: "Blow Moulding",
    href: "/machinery/blow-moulding",
  },
  {
    name: "PET Moulding",
    href: "/machinery/pet-moulding",
  },
  {
    name: "Auxiliary Equipment",
    href: "/machinery/auxiliary-equipment",
  },
  {
    name: "Genuine Parts",
    href: "/machinery/genuine-parts",
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0B2545] text-white">
      {/* Technical Background Blueprint Grid */}
      <div
        className="hero-grid pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      {/* Main Hero Content */}
      <div className="relative mx-auto grid min-h-0 max-w-[1440px] items-center gap-10 px-5 py-14 sm:px-10 sm:py-16 lg:min-h-[720px] lg:grid-cols-[0.92fr_1.08fr] lg:gap-7 lg:px-16 lg:pt-16 lg:pb-20">
        {/* Left Column */}
        <div className="animate-hero-copy relative z-10 max-w-[680px]">
          {/* Main Headline */}
          <h1 className="max-w-[680px] font-heading text-[clamp(2.75rem,9vw,5.6rem)] font-bold leading-[1.08] tracking-[0.02em] text-white sm:text-[clamp(2.5rem,6.2vw,5.6rem)] sm:leading-[1.06] sm:tracking-[0.005em]">
            Powering Industries
            <br />
            with{" "}
            <span className="text-[#FF7A00]">
              Reliable Machinery.
            </span>
          </h1>

          {/* Subtext */}
          <p className="mt-5 max-w-[495px] font-body text-sm leading-7 text-white/75 sm:mt-6 sm:text-base sm:leading-8">
            Discover dependable industrial machinery solutions designed to meet modern manufacturing demands and support your production journey.
          </p>

          {/* Action Buttons */}
          <div className="mt-7 flex w-full flex-col gap-3 min-[420px]:flex-row sm:mt-8 sm:w-auto">
            {/* Explore Machines */}
            <a
              href="#featured-equipment"
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#FF7A00] px-5 font-body text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#E06B00] active:bg-[#E06B00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white min-[420px]:w-auto sm:px-6 motion-reduce:transition-none"
            >
              Explore Our Machines

              <ArrowRight
                className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-active:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </a>

            {/* Contact Us */}
            <Link
              href="/contact"
              className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-white/35 px-5 font-body text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-[#0B2545] active:bg-white active:text-[#0B2545] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white min-[420px]:w-auto sm:px-6 motion-reduce:transition-none"
            >
              Contact Us

              <ArrowUpRight
                className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-active:-translate-y-0.5 group-active:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Right Column: Hero Visual */}
        <div className="animate-hero-photo relative ml-auto w-full max-w-[730px] lg:mr-[-3.5rem] lg:w-[110%]">
          {/* Orange Accent Corner */}
          <div
            className="absolute -right-3 -top-3 z-10 hidden h-20 w-20 border-r-2 border-t-2 border-[#FF7A00] sm:block"
            aria-hidden="true"
          />

          {/* Main Image */}
          <div className="relative aspect-[1.2] overflow-hidden bg-[#1E2631] sm:aspect-[1.42]">
            <Image
              src="/images/keo-hero.jpg"
              alt="Industrial injection moulding machinery in a modern manufacturing facility"
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 55vw"
              className="object-cover"
            />

            {/* Image Gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B2545]/30 via-transparent to-transparent" />

            {/* Floating Image Badge */}
            <div className="absolute bottom-4 left-4 sm:bottom-7 sm:left-7">
              <span className="inline-block max-w-[260px] border-l-[3px] border-[#FF7A00] bg-[#0B2545]/90 px-4 py-3 font-body text-xs font-semibold leading-6 text-white backdrop-blur-sm sm:max-w-[290px] sm:px-5 sm:py-4 sm:text-sm">
                Your Trusted Partner for Used Industrial Machines.
              </span>
            </div>
          </div>

          {/* Technical Caption */}
          <p className="mt-3 text-right font-mono text-[9px] uppercase tracking-[0.12em] text-white/45 sm:text-[10px] sm:tracking-[0.16em]">
            Keo Kartz · Machinery solutions
          </p>
        </div>
      </div>

      {/* Bottom Category Navigation */}
      <div className="relative border-y border-white/15">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 border-l border-white/15 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((item, index) => {
            const isLastCategory = index === categories.length - 1;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex min-h-[72px] items-center justify-between gap-2 border-b border-r border-white/10 px-3 py-4 text-xs font-semibold text-white/80 transition-colors duration-200 hover:bg-white/[0.04] hover:text-[#FF7A00] active:bg-white/[0.04] active:text-[#FF7A00] focus-visible:text-[#FF7A00] sm:min-h-[82px] sm:gap-3 sm:px-4 sm:text-sm lg:px-5 motion-reduce:transition-none ${
                  isLastCategory
                    ? "col-span-2 justify-center gap-2 text-center sm:col-span-1 sm:justify-between sm:text-left"
                    : ""
                }`}
              >
                <span className="leading-5">
                  <span className="mr-1.5 font-mono text-[10px] text-[#FF7A00] sm:mr-2">
                    0{index + 1}
                  </span>
                  {item.name}
                </span>

                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-active:-translate-y-0.5 group-active:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
