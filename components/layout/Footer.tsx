"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
} from "react-icons/fa";

import CurrentYear from "@/components/layout/CurrentYear";

// WhatsApp configuration
const WHATSAPP_NUMBER = "918825780534";

const whatsappHref = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

// Navigation Links
const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Machinery", href: "/machinery" },
  { label: "Sell Your Machine", href: "/sell-your-machine" },
  { label: "Contact", href: "/contact" },
];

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

// Social Links
const socialLinks = [
  {
    label: "WhatsApp",
    href: whatsappHref(
      "Hello Keo Kartz! I would like to enquire about your industrial machinery. Please share more details."
    ),
    icon: FaWhatsapp,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/keo_kartz.machines/",
    icon: FaInstagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/keo.kartz",
    icon: FaFacebookF,
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Footer scroll reveal
  useEffect(() => {
    const element = footerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={footerRef}
      className={`relative mt-20 overflow-hidden bg-[#0B2545] text-white transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-6 opacity-0"
      }`}
    >
      {/* ENGINEERING GRID BACKGROUND */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: "56px 56px",
          maskImage:
            "linear-gradient(to right, black, transparent 90%)",
          WebkitMaskImage:
            "linear-gradient(to right, black, transparent 90%)",
        }}
        aria-hidden="true"
      />

      {/* 1. CTA SECTION */}
      <section className="relative bg-transparent">
        <div className="relative mx-auto flex max-w-[1440px] flex-col items-start gap-7 px-5 py-16 sm:px-10 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:px-16 lg:py-24">
          {/* CTA CONTENT */}
          <div className="max-w-[720px]">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
              Talk with our team
            </p>

            <h2 className="mt-5 font-heading text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[48px]">
              Looking for Industrial
              <br />
              Machinery for Your
              <br />
              <span className="text-[#FF7A00]">Business?</span>
            </h2>

            <p className="mt-4 max-w-[570px] text-sm leading-7 text-white/70 sm:text-base">
              Connect with the Keo Kartz team to discuss your machinery
              requirements.
            </p>
          </div>

          {/* WHATSAPP CTA */}
          <a
            href={whatsappHref(
              "Hello Keo Kartz! I'd like to discuss machinery for my business. Please share more details."
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Talk to our team on WhatsApp"
            className="group inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-[6px] border border-[#FF7A00] bg-[#FF7A00] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-[#0B2545] active:bg-white active:text-[#0B2545] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <FaWhatsapp
              className="size-4 text-white transition-colors duration-200 group-hover:text-[#0B2545] group-active:text-[#0B2545]"
              aria-hidden="true"
            />

            Talk to Our Team on WhatsApp

            <ArrowUpRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      {/* 2. MAIN FOOTER */}
      <footer className="relative bg-transparent">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:gap-x-10 sm:px-10 lg:grid-cols-[1.6fr_1fr_1.3fr] lg:gap-10 lg:px-16 lg:py-16">
          {/* COLUMN 1: BRAND INFORMATION */}
          <div className="col-span-2 pt-5 lg:col-span-1">
            <Link
              href="/"
              aria-label="Keo Kartz Home"
              className="mb-3 inline-flex items-center font-signord text-[18px] leading-none tracking-normal transition-opacity duration-200 hover:opacity-80 active:opacity-80 lg:text-[22px]"
            >
              <span className="text-white">Keo</span>
              <span className="ml-2 text-[#FF7A00]">Kartz</span>
            </Link>

            <p className="max-w-sm text-sm leading-7 text-white/70">
              Industrial machinery and manufacturing equipment for
              evolving production needs.
            </p>

            <p className="mt-3 font-heading text-base font-semibold text-[#FF7A00]">
              Powering Industries. Enabling Progress.
            </p>
          </div>

          {/* COLUMN 2: EXPLORE LINKS */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-white/55">
              Explore
            </h2>

            <div className="mt-4 grid gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="w-fit text-sm text-white/80 transition-colors duration-200 hover:text-[#FF7A00] active:text-[#FF7A00] focus-visible:text-[#FF7A00]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* COLUMN 3: MACHINERY CATEGORIES */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-white/55">
              Machinery
            </h2>

            <div className="mt-4 grid gap-3">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  href={category.href}
                  className="w-fit text-sm text-white/80 transition-colors duration-200 hover:text-[#FF7A00] active:text-[#FF7A00] focus-visible:text-[#FF7A00]"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* 3. BOTTOM BAR */}
        <div className="relative border-t border-white/15 bg-[#07172B]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
            {/* COPYRIGHT */}
            <p className="order-1 text-center sm:text-left">
              © <CurrentYear /> Keo Kartz. All rights reserved.
            </p>

            {/* SOCIAL MEDIA */}
            <div className="order-2 flex items-center justify-center gap-5 sm:order-3 sm:justify-end sm:gap-6">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex min-h-10 items-center gap-2 text-white/60 transition-colors duration-200 hover:text-[#FF7A00] active:text-[#FF7A00] focus-visible:text-[#FF7A00]"
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>

            {/* DEVELOPER CREDIT */}
            <p className="order-3 text-center text-xs text-white/50 sm:order-2 sm:text-right">
              Designed &amp; Developed by{" "}
              <a
                href="https://dharaniliv.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit DevByDharani portfolio"
                className="font-semibold text-[#FF7A00] underline-offset-4 transition-colors duration-200 hover:text-white hover:underline active:text-white active:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7A00]"
              >
                DevByDharani
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
