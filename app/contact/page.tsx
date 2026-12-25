
"use client";

import { useEffect, useRef, useState, type ChangeEvent, type SyntheticEvent } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
} from "react-icons/fa";

const WHATSAPP_NUMBER = "918825780534";
const PHONE_NUMBER = "+918825780534";
const EMAIL_ADDRESS = "keokartz@gmail.com";

const whatsappHref = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const emailHref = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
  "Machinery Enquiry - Keo Kartz"
)}&body=${encodeURIComponent(
  "Hello Keo Kartz,\n\nI would like to enquire about your industrial machinery. Please share more details.\n\nThank you."
)}`;

const machineryOptions = [
  "Injection Moulding",
  "Blow Moulding",
  "PET Moulding",
  "Auxiliary Equipment",
  "Genuine Parts",
  "Multiple Categories",
  "Other / Not Sure",
];


type CustomDropdownProps = {
  id: string;
  name: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (name: string, value: string) => void;
};

function CustomDropdown({
  id,
  name,
  value,
  options,
  placeholder,
  onChange,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full cursor-pointer items-center justify-between rounded-lg border bg-white px-4 py-3.5 text-left text-base outline-none transition-all duration-200 sm:text-sm ${
          isOpen
            ? "border-[#FF7A00] ring-2 ring-[#FF7A00]/10"
            : "border-[#E5E7EB] hover:border-[#CBD5E1]"
        }`}
      >
        <span className={value ? "text-[#1F2937]" : "text-[#94A3B8]"}>
          {value || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-[#64748B] transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#FF7A00]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 top-full z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-xl shadow-[#0B2545]/10"
        >
          {options.map((option) => {
            const selected = value === option;

            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(name, option);
                  setIsOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3.5 py-3 text-left text-sm transition-colors duration-150 ${
                  selected
                    ? "bg-[#FFF3E8] font-semibold text-[#E96D00]"
                    : "text-[#334155] hover:bg-[#FFF3E8] hover:text-[#E96D00] active:bg-[#FFE7D2]"
                }`}
              >
                <span>{option}</span>
                {selected && (
                  <span className="text-xs font-semibold text-[#E96D00]">
                    Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ContactPage() {
  const pageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const revealItems = page.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.classList.remove("translate-y-6", "opacity-0");
            element.classList.add("translate-y-0", "opacity-100");
            currentObserver.unobserve(element);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    category: "",
    message: "",
  });

  const [error, setError] = useState("");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleDropdownChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^[+]?[\d\s()-]{7,20}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!phoneRegex.test(formData.phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (formData.email.trim() && !emailRegex.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!formData.category) {
      setError("Please select a machinery category.");
      return;
    }

    if (!formData.message.trim()) {
      setError("Please enter your message.");
      return;
    }

    const whatsappMessage = `
Hello Keo Kartz! I would like to enquire about your machinery.

Contact Details
Name: ${formData.name}
Phone: ${formData.phone}
${formData.email ? `Email: ${formData.email}` : ""}
${formData.company ? `Company: ${formData.company}` : ""}

Category: ${formData.category}

${formData.message}

Looking forward to hearing from you.
    `.trim();

    const whatsappURL = whatsappHref(whatsappMessage);

    // Open WhatsApp with the enquiry details before clearing the form.
    window.open(whatsappURL, "_blank", "noopener,noreferrer");

    // Reset every field only after the enquiry has passed validation.
    setFormData({
      name: "",
      phone: "",
      email: "",
      company: "",
      category: "",
      message: "",
    });
    setError("");
  };

  const inputClasses =
    "w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-3.5 text-sm text-[#1F2937] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10";

  return (
    <main ref={pageRef} className="overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white">
        {/* Subtle engineering grid, matching the Lovable reference */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to right, black, transparent 90%)",
            WebkitMaskImage: "linear-gradient(to right, black, transparent 90%)",
          }}
        />

        <div className="relative mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:px-16 lg:py-20">
          {/* LEFT: HERO COPY */}
          <div data-reveal className="relative z-10 translate-y-6 opacity-0 transition-all duration-700 ease-out">
            <p className="font-heading text-xs font-bold uppercase leading-relaxed tracking-[0.2em] text-[#FF7A00]">
              Contact / Keo Kartz
            </p>

            <h1 className="mt-5 max-w-[650px] font-heading text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-[60px]">
              Let's Talk About Your{" "}
              <span className="text-[#FF7A00]">Machinery Needs.</span>
            </h1>

            <p className="mt-6 max-w-[560px] text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Looking for the right industrial machinery or need more
              information? Get in touch with our team. We're here to help you
              explore the right solutions for your business.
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
                alt="Machinery and moulding equipment in a production facility"
                width={1200}
                height={912}
                priority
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

      {/* CONTACT SECTION */}
      <section className="mt-1 bg-[#F8FAFC] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          {/* LEFT CONTACT INFORMATION */}
          <div data-reveal className="relative translate-y-6 overflow-hidden rounded-2xl bg-[#0B2545] p-6 text-white opacity-0 transition-all duration-700 ease-out sm:p-8 lg:p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FF7A00]/10 blur-3xl" />

            <div className="relative">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF7A00]">
                Get in touch
              </span>

              <h2 className="mt-4 font-heading text-3xl font-bold leading-tight sm:text-4xl">
                We'd Love to Hear From You.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/65">
                Have a question about a machine, spare parts, or our services?
                Reach out to us through any of the channels below.
              </p>

              {/* CONTACT DETAILS */}
              <div className="mt-10 space-y-7">
                {/* WHATSAPP */}
                <a
                  href={whatsappHref(
                    "Hello Keo Kartz! I would like to enquire about your industrial machinery. Please share more details."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contact Keo Kartz on WhatsApp"
                  className="group flex items-start gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] transition-colors group-hover:bg-[#FF7A00] group-hover:text-white group-active:bg-[#FF7A00] group-active:text-white">
                    <FaWhatsapp size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white/50">
                      WhatsApp
                    </p>
                    <p className="mt-1 break-words text-base font-semibold text-white">
                      +91 88257 80534
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Chat with our team
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="mt-1 text-white/40 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FF7A00] group-active:-translate-y-1 group-active:translate-x-1 group-active:text-[#FF7A00]"
                  />
                </a>

                {/* PHONE */}
                <a
                  href={`tel:${PHONE_NUMBER}`}
                  className="group flex items-start gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] transition-colors group-hover:bg-[#FF7A00] group-hover:text-white group-active:bg-[#FF7A00] group-active:text-white">
                    <Phone size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white/50">
                      Phone
                    </p>
                    <p className="mt-1 text-base font-semibold text-white">
                      +91 88257 80534
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Give us a call
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="mt-1 text-white/40 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FF7A00] group-active:-translate-y-1 group-active:translate-x-1 group-active:text-[#FF7A00]"
                  />
                </a>

                {/* EMAIL */}
                <a
                  href={emailHref}
                  aria-label="Email Keo Kartz"
                  className="group flex items-start gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FF7A00] transition-colors group-hover:bg-[#FF7A00] group-hover:text-white group-active:bg-[#FF7A00] group-active:text-white">
                    <Mail size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white/50">
                      Email
                    </p>
                    <p className="mt-1 break-all text-base font-semibold text-white">
                      {EMAIL_ADDRESS}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Send us an email
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="mt-1 shrink-0 text-white/40 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FF7A00] group-active:-translate-y-1 group-active:translate-x-1 group-active:text-[#FF7A00]"
                  />
                </a>
              </div>

              {/* SOCIAL MEDIA */}
              <div className="mt-12 border-t border-white/10 pt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                  Follow Us
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <a
                    href="https://www.instagram.com/keo_kartz.machines/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-white transition-all hover:border-[#FF7A00] hover:bg-[#FF7A00] hover:text-white active:border-[#FF7A00] active:bg-[#FF7A00] active:text-white"
                  >
                    <FaInstagram size={19} />
                  </a>

                  <a
                    href="https://www.facebook.com/keo.kartz"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-white transition-all hover:border-[#FF7A00] hover:bg-[#FF7A00] hover:text-white active:border-[#FF7A00] active:bg-[#FF7A00] active:text-white"
                  >
                    <FaFacebookF size={17} />
                  </a>

                  <a
                    href={whatsappHref(
                      "Hello Keo Kartz! I would like to enquire about your industrial machinery. Please share more details."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-white transition-all hover:border-[#FF7A00] hover:bg-[#FF7A00] hover:text-white active:border-[#FF7A00] active:bg-[#FF7A00] active:text-white"
                  >
                    <FaWhatsapp size={19} />
                  </a>
                </div>
              </div>

              {/* BOTTOM NOTE */}
              <div className="mt-10 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <CheckCircle2
                  size={20}
                  className="shrink-0 text-[#FF7A00]"
                />
                <p className="text-xs leading-5 text-white/65">
                  Have a specific machinery requirement? Send us an enquiry
                  and let's discuss it.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT ENQUIRY FORM */}
          <div data-reveal className="translate-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-5 opacity-0 shadow-sm transition-all duration-700 ease-out [transition-delay:150ms] sm:p-8 lg:p-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF7A00]">
                Send an enquiry
              </span>

              <h2 className="mt-3 font-heading text-3xl font-bold text-[#0B2545] sm:text-4xl">
                Tell Us About Your Requirements.
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#64748B]">
                Share a few details about your machinery needs, and our team will get back to you with the information and guidance you need.
              </p>
            </div>

            <form noValidate onSubmit={handleSubmit} className="mt-9 space-y-5" autoComplete="off">
              {/* NAME AND PHONE */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-[#1F2937]"
                  >
                    Your Name <span className="text-[#FF7A00]">*</span>
                  </label>

                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    type="text"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-[#1F2937]"
                  >
                    Phone Number <span className="text-[#FF7A00]">*</span>
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>
              </div>

              {/* EMAIL AND COMPANY */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#1F2937]"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="email"
                    autoComplete="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>

                <div>
                  <label
                    htmlFor="company"
                    className="mb-2 block text-sm font-semibold text-[#1F2937]"
                  >
                    Company Name
                  </label>

                  <input
                    id="company"
                    name="company"
                    autoComplete="organization"
                    type="text"
                    placeholder="Your company name"
                    value={formData.company}
                    onChange={handleChange}
                    className={inputClasses}
                  />
                </div>
              </div>

              {/* MACHINERY CATEGORY */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-semibold text-[#1F2937]"
                >
                  Machinery Category{" "}
                  <span className="text-[#FF7A00]">*</span>
                </label>

                <CustomDropdown
                  id="category"
                  name="category"
                  value={formData.category}
                  options={machineryOptions}
                  placeholder="Select a machinery category"
                  onChange={handleDropdownChange}
                />
              </div>

              {/* MESSAGE */}
              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#1F2937]"
                >
                  Your Message <span className="text-[#FF7A00]">*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Tell us about the machinery you're looking for..."
                  value={formData.message}
                  onChange={handleChange}
                  className={`${inputClasses} resize-none`}
                />
              </div>

              {/* ERROR */}
              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-3 rounded-xl border border-[#F2C58B] bg-[#FFF8ED] px-4 py-3.5 text-[#7C4A16]"
                >
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium leading-6">{error}</p>
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-[#FF7A00] px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e96d00] hover:shadow-lg hover:shadow-[#FF7A00]/20 active:-translate-y-0.5 active:bg-[#e96d00] active:shadow-lg active:shadow-[#FF7A00]/20 focus:outline-none focus:ring-2 focus:ring-[#FF7A00] focus:ring-offset-2"
              >
                Send Enquiry
                <ArrowUpRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-active:translate-x-1 group-active:-translate-y-1"
                />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
