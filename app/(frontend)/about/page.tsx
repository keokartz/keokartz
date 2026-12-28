"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Cog, ShieldCheck, Target } from "lucide-react";

const principles = [
  {
    title: "Technical Knowledge",
    description:
      "Bringing engineering knowledge and technical understanding to machinery and industrial solutions.",
    icon: Cog,
  },
  {
    title: "Dependable Solutions",
    description:
      "Focusing on reliable machinery, quality components and practical solutions for manufacturers.",
    icon: ShieldCheck,
  },
  {
    title: "Customer Satisfaction",
    description:
      "Understanding operational requirements and helping customers explore suitable solutions.",
    icon: Target,
  },
];

const brandValues = [
  {
    letter: "K",
    word: "Knowledge",
    description:
      "Technical understanding and knowledge of machinery and industrial requirements.",
  },
  {
    letter: "E",
    word: "Engineering",
    description:
      "An engineering mindset focused on technology and practical solutions.",
  },
  {
    letter: "O",
    word: "Operations",
    description:
      "Supporting industrial operations through dependable equipment and solutions.",
  },
];

const services = [
  {
    title: "Injection Moulding Machines",
    subtitle: "Plastic Processing Machinery",
    description:
      "Used injection moulding machines for diverse plastic manufacturing applications and production requirements.",
  },
  {
    title: "Blow Moulding Machines",
    subtitle: "Plastic Processing Machinery",
    description:
      "Blow moulding machinery solutions to support different plastic processing applications and manufacturing needs.",
  },
 {
  title: "PET Blowing",
  subtitle: "PET Processing Solutions",
  description:
    "PET blowing machinery for producing plastic bottles and containers from preforms for different manufacturing applications.",
},
  {
    title: "Auxiliary Equipment",
    subtitle: "Production Support Equipment",
    description:
      "Supporting equipment for plastic processing machines to meet the requirements of different production setups.",
  },
  {
    title: "PLC Systems",
    subtitle: "Industrial Control Systems",
    description:
      "PLC systems for machinery control and industrial applications across plastic manufacturing operations.",
  },
  {
    title: "Servo Systems",
    subtitle: "Motion Control Systems",
    description:
      "Servo systems supporting machinery motion, control and industrial manufacturing applications.",
  },
  {
    title: "Industrial Automation Components",
    subtitle: "Automation Solutions",
    description:
      "Industrial automation components to support machinery systems and manufacturing operations.",
  },
  {
    title: "Spare Parts",
    subtitle: "Machinery & Equipment Parts",
    description:
      "Spare parts for plastic processing machines and auxiliary equipment to support ongoing operational requirements.",
  },
  {
    title: "Technical Support",
    subtitle: "Service & Assistance",
    description:
      "Technical service and support to help businesses maintain efficient and reliable production operations.",
  },
];

const engineeringGrid = {
  backgroundImage:
    "linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
  maskImage: "linear-gradient(to right, black, transparent 90%)",
  WebkitMaskImage: "linear-gradient(to right, black, transparent 90%)",
} as const;

export default function AboutPage() {
  const pageRef = useRef<HTMLElement | null>(null);

  // SCROLL REVEAL ANIMATION
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const elements = page.querySelectorAll<HTMLElement>("[data-reveal]");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      elements.forEach((element) => {
        element.classList.remove("translate-y-6", "opacity-0");
        element.classList.add("translate-y-0", "opacity-100");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("translate-y-6", "opacity-0");
            entry.target.classList.add("translate-y-0", "opacity-100");

            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px",
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main ref={pageRef} className="overflow-hidden bg-white">
      {/* ================================================== */}
      {/* HERO SECTION */}
      {/* ================================================== */}

      <section className="relative overflow-hidden bg-[#0B2545] text-white">
        {/* ENGINEERING GRID */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={engineeringGrid}
        />

        <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 py-14 sm:gap-12 sm:px-10 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:gap-14 lg:px-16 lg:py-24 xl:px-20">
          {/* LEFT: HERO CONTENT */}
          <div
            data-reveal
            className="relative z-10 translate-y-6 opacity-0 transition-all duration-700 ease-out"
          >
            <p className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
              About / Keo Kartz
            </p>

            <h1 className="mt-5 max-w-[650px] font-heading text-[clamp(2.35rem,7vw,4rem)] font-bold leading-[1.12] tracking-[-0.04em] text-white sm:mt-6">
              Engineering Beyond
              <span className="block text-[#FF7A00]">Expectations.</span>
            </h1>

            <p className="mt-5 max-w-[540px] font-body text-[13px] leading-[1.9] text-white/70 sm:mt-7 sm:text-base sm:leading-[2]">
              Bringing together machinery, automation, quality components and
              technical support to meet the evolving needs of the plastics
              manufacturing industry.
            </p>
          </div>

          {/* RIGHT: MACHINERY IMAGE */}
          <div
            data-reveal
            className="relative mx-auto w-full max-w-[620px] translate-y-6 opacity-0 transition-all duration-700 ease-out [transition-delay:150ms] lg:mx-0 lg:justify-self-end"
          >
            <div className="relative overflow-hidden border border-white/15 bg-[#07172B] shadow-[0_24px_65px_rgba(0,0,0,0.28)]">
             <Image
  src="/images/keo-hero.jpg"
  alt="Industrial machinery and plastic processing equipment"
  width={1200}
  height={912}
  priority
  quality={85}
  sizes="(max-width: 1024px) 100vw, 44vw"
  className="aspect-[1.35/1] w-full object-cover sm:aspect-[1.55/1]"
/>

              {/* IMAGE OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/70 via-transparent to-transparent" />

              {/* BRAND LABEL */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="h-10 w-[3px] shrink-0 bg-[#FF7A00]" />

                  <div>
                    <p className="font-signord text-[18px] leading-none tracking-normal sm:text-[22px]">
                      <span className="text-white">Keo</span>{" "}
                      <span className="text-[#FF7A00]">Kartz</span>
                    </p>

                    <p className="mt-1 font-body text-[9px] font-medium uppercase tracking-[0.13em] text-white/75 sm:text-[10px] sm:tracking-[0.2em]">
                      Industrial Machinery Solutions
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ORANGE CORNER ACCENT */}
            <div
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 -z-10 h-16 w-16 border-b-2 border-r-2 border-[#FF7A00] sm:-bottom-4 sm:-right-4 sm:h-24 sm:w-24"
            />
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}

      <section className="bg-white px-5 py-16 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto grid w-full max-w-[1280px] items-center gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-20">
          {/* MOBILE SECTION LABEL */}
          <div
            data-reveal
            className="translate-y-6 opacity-0 transition-all duration-700 ease-out lg:hidden"
          >
            <p className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
              Who We Are
            </p>
          </div>

          {/* IMAGE */}
          <div
            data-reveal
            className="relative mx-auto w-full max-w-[600px] translate-y-6 opacity-0 transition-all duration-700 ease-out lg:row-span-2"
          >
            <div
              aria-hidden="true"
              className="absolute -left-2.5 -top-2.5 h-16 w-16 border-l-2 border-t-2 border-[#2563EB] sm:-left-4 sm:-top-4 sm:h-24 sm:w-24"
            />

            <div className="group relative aspect-[5/4] overflow-hidden bg-[#F3F4F6]">
              <Image
                src="/images/category-1.jpg"
                alt="Plastic processing machinery at an industrial facility"
                fill
                loading="lazy"
                quality={90}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] group-active:scale-[1.025] motion-reduce:transition-none"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/55 via-transparent to-transparent" />

              {/* BRAND LABEL */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8">
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="h-10 w-[3px] shrink-0 bg-[#FF7A00]" />

                  <div>
                    <p className="font-signord text-[18px] leading-none tracking-normal sm:text-[22px]">
                      <span className="text-white">Keo</span>{" "}
                      <span className="text-[#FF7A00]">Kartz</span>
                    </p>

                    <p className="mt-1 font-body text-[9px] font-medium uppercase tracking-[0.13em] text-white/75 sm:text-[10px] sm:tracking-[0.2em]">
                      Industrial Machinery Solutions
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 -z-10 h-16 w-16 border-b-2 border-r-2 border-[#FF7A00] sm:-bottom-4 sm:-right-4 sm:h-28 sm:w-28"
            />
          </div>

          {/* CONTENT */}
          <div
            data-reveal
            className="translate-y-6 opacity-0 transition-all duration-700 ease-out [transition-delay:150ms] lg:translate-y-8"
          >
            {/* DESKTOP SECTION LABEL */}
            <p className="hidden font-body text-xs font-bold uppercase tracking-[0.2em] text-[#FF7A00] lg:block">
              Who We Are
            </p>

            <h2 className="mt-1 font-heading text-[clamp(2rem,5vw,2.625rem)] font-bold leading-[1.15] tracking-[-0.035em] text-[#0B2545] lg:mt-4">
              Your Partner in
              <span className="block text-[#FF7A00]">
                Industrial Machinery.
              </span>
            </h2>

            <div className="mt-5 space-y-4 font-body text-[13px] leading-[1.9] text-[#475569] sm:mt-7 sm:space-y-5 sm:text-base sm:leading-[2]">
              <p>
                Keo Kartz is a plastic machinery and industrial solutions
                provider, specialising in used plastic processing machinery,
                auxiliary equipment, automation systems and industrial spare
                parts.
              </p>

              <p>
                We bring together a diverse range of machinery, equipment and
                automation components to cater to the requirements of the
                plastics manufacturing industry.
              </p>

              <p>
                Beyond machinery supply, we also provide spare parts for plastic
                processing machines and auxiliary equipment, along with
                technical service and support to help businesses maintain
                efficient and reliable production operations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* BRAND STORY */}
      {/* ================================================== */}

      <section className="relative overflow-hidden bg-[#0B2545] px-5 py-16 text-white sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        {/* ENGINEERING GRID */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={engineeringGrid}
        />

        <div className="relative mx-auto w-full max-w-[1280px]">
          {/* SECTION INTRODUCTION */}
          <div
            data-reveal
            className="grid translate-y-6 gap-7 opacity-0 transition-all duration-700 ease-out lg:grid-cols-[0.85fr_1.15fr] lg:items-end lg:gap-16"
          >
            <div>
              <p className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
                Our Brand Story
              </p>

              <h2 className="mt-4 font-heading text-[clamp(2rem,5vw,2.875rem)] font-bold leading-[1.15] tracking-[-0.035em] text-white sm:text-4xl lg:text-[46px]">
                More Than a Name.
                <span className="block text-[#FF7A00]">A Vision.</span>
              </h2>
            </div>

            <div className="max-w-[620px]">
              <p className="font-body text-[13px] leading-[1.9] text-white/75 sm:text-base sm:leading-[2]">
                KEO-KARTZ is a name created to represent our vision of bringing
                engineering knowledge, technology and industrial solutions
                together under one brand.
              </p>

              <p className="mt-4 font-body text-[13px] leading-[1.9] text-white/75 sm:text-base sm:leading-[2]">
                KEO reflects our engineering mindset, while KARTZ represents
                strength, precision and individuality. Together, they express
                our ambition to deliver reliable machinery, advanced technology,
                quality components and practical industrial solutions.
              </p>
            </div>
          </div>

          {/* BRAND STATEMENT */}
          <div
            data-reveal
            className="mt-10 flex translate-y-6 flex-col gap-3 border-y border-white/10 py-5 opacity-0 transition-all duration-700 ease-out sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:py-7"
          >
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50 sm:text-xs sm:tracking-[0.18em]">
              The philosophy behind our name
            </p>

            <p className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
              Engineering Beyond{" "}
              <span className="text-[#FF7A00]">Expectations.</span>
            </p>
          </div>

          {/* BRAND IDENTITY PANEL */}
          <div
            data-reveal
            className="mt-8 translate-y-6 opacity-0 transition-all duration-700 ease-out [transition-delay:150ms] sm:mt-12"
          >
            <div className="relative overflow-hidden border border-white/10 bg-[#071B35] shadow-[0_25px_70px_rgba(0,0,0,0.2)]">
              {/* KEO BRAND PANEL + VALUES */}
              <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
                {/* KEO BRAND PANEL */}
                <div className="relative flex flex-col items-center justify-center border-b border-white/10 px-6 py-8 text-center sm:px-10 sm:py-12 lg:items-start lg:border-b-0 lg:border-r lg:px-12 lg:text-left">
                  <p className="font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
                    The Meaning Behind
                  </p>

                  <h3 className="mt-4 font-signord text-6xl leading-none tracking-normal sm:mt-5 sm:text-7xl">
                    <span className="text-white">Keo</span>
                  </h3>
                </div>

                {/* KEO VALUES */}
                <div className="grid sm:grid-cols-3">
                  {brandValues.map((item, index) => (
                    <div
                      key={item.letter}
                      className={`group px-6 py-6 text-center transition-colors duration-300 hover:bg-white/[0.05] active:bg-white/[0.05] sm:px-5 sm:py-9 ${
                        index !== 2
                          ? "border-b border-white/10 sm:border-b-0 sm:border-r"
                          : ""
                      }`}
                    >
                      <span className="font-heading text-4xl font-extrabold text-[#FF7A00] sm:text-5xl">
                        {item.letter}
                      </span>

                      <h4 className="mt-3 font-heading text-base font-bold text-white sm:mt-5 sm:text-lg">
                        {item.word}
                      </h4>

                      <p className="mt-2 font-body text-[12px] leading-[1.8] text-white/55 sm:mt-3 sm:text-sm sm:leading-6">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* KARTZ BRAND MEANING */}
              <div className="relative border-t border-white/10 bg-[#0D2B4F] px-6 py-7 sm:px-10 sm:py-11">
                <div className="grid gap-5 sm:grid-cols-[0.8fr_1.2fr] sm:items-center sm:gap-10">
                  {/* KARTZ WORDMARK */}
                  <div>
                    <h3 className="font-signord text-6xl leading-none tracking-normal sm:text-7xl">
                      <span className="text-[#FF7A00]">Kartz</span>
                    </h3>

                    <p className="mt-3 font-body text-[9px] font-semibold uppercase tracking-[0.13em] text-white/60 sm:mt-4 sm:text-[11px] sm:tracking-[0.16em]">
                      Strength · Precision · Individuality
                    </p>
                  </div>

                  {/* KARTZ DESCRIPTION */}
                  <p className="max-w-[580px] font-body text-[13px] leading-[1.9] text-white/65 sm:text-base sm:leading-[2]">
                    KARTZ represents the strength, precision and individuality
                    that define our brand identity. Together, KEO-KARTZ reflects
                    our ambition to bring machinery, automation and engineering
                    solutions together under one name.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* WHAT WE OFFER */}
      {/* ================================================== */}

      <section className="relative overflow-hidden bg-[#F8FAFC] px-5 py-16 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="relative mx-auto w-full max-w-[1280px]">
          {/* SECTION HEADER */}
          <div
            data-reveal
            className="translate-y-6 opacity-0 transition-all duration-700 ease-out"
          >
            <p className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
              What We Offer
            </p>

            <h2 className="mt-4 max-w-[850px] font-heading text-[clamp(2rem,5vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.035em] text-[#0B2545] sm:text-4xl lg:text-[44px]">
              Solutions for Every Stage of
              <br className="hidden lg:block" />{" "}
              <span className="text-[#FF7A00] lg:block">
                Plastic Manufacturing.
              </span>
            </h2>
          </div>

          {/* SOLUTIONS GRID */}
          <div className="mt-9 grid grid-cols-1 gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:mt-14 lg:grid-cols-3 lg:gap-5">
            {services.map((service, index) => (
              <article
                key={service.title}
                data-reveal
                className="group relative flex min-h-[205px] translate-y-6 flex-col overflow-hidden border border-[#E5E7EB] bg-white p-5 opacity-0 transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#FF7A00]/50 hover:shadow-[0_16px_40px_rgba(11,37,69,0.07)] active:border-[#FF7A00]/50 active:shadow-[0_16px_40px_rgba(11,37,69,0.07)] motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[230px] sm:p-6 lg:min-h-[250px] lg:p-7"
                style={{
                  transitionDelay: `${Math.min(index * 65, 350)}ms`,
                }}
              >
                {/* CATEGORY LABEL */}
                <div className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
                  <span className="h-[3px] w-9 shrink-0 bg-[#FF7A00] transition-all duration-300 group-hover:w-16 group-active:w-16 sm:w-10" />

                  <span className="text-right font-body text-[9px] font-semibold uppercase tracking-[0.1em] text-[#2563EB] sm:text-[10px] sm:tracking-[0.14em]">
                    {service.subtitle}
                  </span>
                </div>

                {/* CARD CONTENT */}
                <div>
                  <h3 className="font-heading text-lg font-bold leading-snug text-[#0B2545] transition-colors duration-300 group-hover:text-[#FF7A00] group-active:text-[#FF7A00] sm:text-xl lg:text-[22px]">
                    {service.title}
                  </h3>

                  <p className="mt-3 font-body text-[12px] leading-[1.9] text-[#64748B] sm:mt-4 sm:text-[13px] sm:leading-7">
                    {service.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* OUR COMMITMENT */}
      {/* ================================================== */}

      <section className="bg-white px-5 py-16 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto w-full max-w-[1280px]">
          <div className="grid items-start gap-9 sm:gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
            {/* LEFT CONTENT */}
            <div
              data-reveal
              className="translate-y-6 opacity-0 transition-all duration-700 ease-out"
            >
              <p className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-xs">
                Our Commitment
              </p>

              <h2 className="mt-4 font-heading text-[clamp(2rem,5vw,2.625rem)] font-bold leading-[1.15] tracking-[-0.035em] text-[#0B2545]">
                Reliable Solutions.
                <span className="block text-[#FF7A00]">Practical Support.</span>
              </h2>

              <div className="mt-5 space-y-4 font-body text-[13px] leading-[1.9] text-[#475569] sm:mt-7 sm:space-y-5 sm:text-base sm:leading-[2]">
                <p>
                  At Keo Kartz, we focus on technical knowledge, dependable
                  solutions and customer satisfaction. Our commitment is to
                  deliver reliable machinery, quality components and practical
                  industrial solutions that support the growth of the plastics
                  manufacturing industry.
                </p>

                <p>
                  We aim to help manufacturers find the right equipment,
                  components and technical support to meet their operational
                  requirements.
                </p>
              </div>
            </div>

            {/* PRINCIPLE CARDS */}
            <div className="space-y-3 sm:space-y-4">
              {principles.map((principle, index) => {
                const Icon = principle.icon;

                return (
                  <article
                    key={principle.title}
                    data-reveal
                    className="group flex translate-y-6 gap-4 border border-[#E5E7EB] bg-[#F8FAFC] p-4 opacity-0 transition-all duration-500 ease-out hover:border-[#FF7A00]/50 hover:bg-white hover:shadow-[0_12px_30px_rgba(11,37,69,0.06)] active:border-[#FF7A00]/50 active:bg-white motion-reduce:transition-none sm:gap-6 sm:p-6"
                    style={{
                      transitionDelay: `${index * 100}ms`,
                    }}
                  >
                    {/* ICON */}
                    <div className="grid size-11 shrink-0 place-items-center rounded-[6px] border border-[#FF7A00]/25 bg-[#FFF4EA] text-[#FF7A00] transition-colors duration-300 group-hover:border-[#FF7A00] group-hover:bg-[#FF7A00] group-hover:text-white group-active:border-[#FF7A00] group-active:bg-[#FF7A00] group-active:text-white sm:size-14">
                      <Icon size={21} strokeWidth={1.7} />
                    </div>

                    {/* CONTENT */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-[15px] font-bold leading-snug text-[#0B2545] sm:text-lg">
                        {principle.title}
                      </h3>

                      <p className="mt-2 font-body text-[12px] leading-[1.85] text-[#64748B] sm:text-sm sm:leading-7">
                        {principle.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
