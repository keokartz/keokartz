"use client";

import {
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
  type ChangeEvent,
} from "react";
import Image from "next/image";
import { ArrowUpRight, AlertCircle, ChevronDown, Check } from "lucide-react";

const WHATSAPP_NUMBER = "918825780534";

const machineryOptions = [
  "Injection Moulding Machine",
  "Blow Moulding Machine",
  "PET Blowing Machine",
  "Auxiliary Equipment",
  "PLC Systems",
  "Servo Systems",
  "Industrial Automation Components",
  "Spare Parts",
  "Other Machinery",
];

const conditionOptions = [
  "Brand New",
  "Excellent",
  "Good",
  "Fair",
  "Needs Repair",
];

const inputClasses =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-3.5 text-base text-[#1F2937] sm:text-sm outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10";

type FormData = {
  name: string;
  phone: string;
  email: string;
  company: string;
  category: string;
  machine: string;
  year: string;
  condition: string;
  price: string;
  location: string;
  message: string;
};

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
                  <Check size={16} className="shrink-0 text-[#FF7A00]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SellYourMachinePage() {
  const pageRef = useRef<HTMLElement | null>(null);

  const [maxYear, setMaxYear] = useState<number | undefined>(undefined);

  const initialFormData: FormData = {
    name: "",
    phone: "",
    email: "",
    company: "",
    category: "",
    machine: "",
    year: "",
    condition: "",
    price: "",
    location: "",
    message: "",
  };

  const [formData, setFormData] = useState<FormData>(initialFormData);

  const [error, setError] = useState("");

  const resetForm = () => {
    setFormData({ ...initialFormData });
    setError("");
  };

  useEffect(() => {
    setMaxYear(new Date().getFullYear() + 1);

    const page = pageRef.current;
    if (!page) return;

    const revealItems = page.querySelectorAll<HTMLElement>("[data-reveal]");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Show content immediately when the visitor prefers reduced motion.
    if (prefersReducedMotion) {
      revealItems.forEach((item) => {
        item.classList.remove("translate-y-6", "opacity-0");
        item.classList.add("translate-y-0", "opacity-100");
      });
      return;
    }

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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleDropdownChange = (name: string, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const phoneRegex = /^[+]?[0-9\s()-]{7,20}$/;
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

    if (!formData.machine.trim()) {
      setError("Please enter the machine name or model.");
      return;
    }

    if (!formData.condition) {
      setError("Please select the machine condition.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Please enter the machine location.");
      return;
    }

    const whatsappMessage = `
Hello Keo Kartz! I would like to sell my machinery.

SELLER DETAILS

Name: ${formData.name}
Phone: ${formData.phone}
${formData.email ? `Email: ${formData.email}` : ""}
${formData.company ? `Company: ${formData.company}` : ""}

MACHINE DETAILS

Category: ${formData.category}
Machine Name / Model: ${formData.machine}
${formData.year ? `Manufacturing Year: ${formData.year}` : ""}
Condition: ${formData.condition}
${formData.price ? `Expected Selling Price: ${formData.price}` : ""}
Location: ${formData.location}

${formData.message ? `Additional Details:\n${formData.message}` : ""}

Looking forward to hearing from you.
    `.trim();

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      whatsappMessage,
    )}`;

    // Open WhatsApp with the completed enquiry, then clear the form.
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
    resetForm();
  };

  return (
    <main ref={pageRef} className="overflow-hidden bg-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to right, black, transparent 90%)",
            WebkitMaskImage:
              "linear-gradient(to right, black, transparent 90%)",
          }}
        />

        <div className="relative mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:gap-10 sm:px-8 sm:py-16 md:px-10 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:gap-12 lg:px-16 lg:py-20">
          <div
            data-reveal
            className="relative z-10 translate-y-6 opacity-0 transition-all duration-700 ease-out motion-reduce:transition-none"
          >
            <p className="font-heading text-xs font-bold uppercase leading-relaxed tracking-[0.2em] text-[#FF7A00]">
              Sell Your Machine / Keo Kartz
            </p>

            <h1 className="mt-5 max-w-[650px] font-heading text-[clamp(2.25rem,7vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[60px]">
              Looking to Sell Your{" "}
              <span className="text-[#FF7A00]">Machinery?</span>
            </h1>

            <p className="mt-5 max-w-[560px] text-sm leading-7 text-white/70 sm:mt-6 sm:text-base sm:leading-8">
              Have used plastic processing machinery or industrial equipment to
              sell? Share your machine details with Keo Kartz. Our team would be
              happy to connect with you and discuss further.
            </p>
          </div>

          <div
            data-reveal
            className="relative mx-auto w-full max-w-[620px] translate-y-6 opacity-0 transition-all duration-700 ease-out motion-reduce:transition-none [transition-delay:150ms] lg:mx-0 lg:justify-self-end"
          >
            <div className="relative overflow-hidden border border-white/15 bg-[#07172B] shadow-[0_24px_65px_rgba(0,0,0,0.28)]">
             <Image
  src="/images/sell-your-machine.jpg"
  alt="Industrial machinery in a production facility"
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

      {/* ENQUIRY FORM SECTION */}
      <section className="bg-[#F8FAFC] px-4 py-12 sm:px-6 sm:py-16 md:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-[1000px]">
          <div
            data-reveal
            className="mb-8 translate-y-6 text-center opacity-0 transition-all duration-700 ease-out motion-reduce:transition-none sm:mb-12"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF7A00]">
              Machinery Enquiry
            </span>

            <h2 className="mt-3 font-heading text-[clamp(1.75rem,5vw,2.5rem)] font-bold leading-tight text-[#0B2545]">
              Tell Us About Your{" "}
              <span className="text-[#FF7A00]">Machine.</span>
            </h2>

            <p className="mx-auto mt-3 max-w-[620px] text-sm leading-7 text-[#64748B]">
              Provide a few details about the machinery you want to sell. Our
              team will review your enquiry and get in touch with you.
            </p>
          </div>

          <div
            data-reveal
            className="translate-y-6 rounded-2xl border border-[#E5E7EB] bg-white p-4 opacity-0 shadow-sm transition-all duration-700 ease-out motion-reduce:transition-none sm:p-7 md:p-8 lg:p-10"
          >
            <form
              onSubmit={handleSubmit}
              className="space-y-7 sm:space-y-8"
              autoComplete="off"
            >
              {/* SELLER DETAILS */}
              <div>
                <div className="mb-5 sm:mb-6">
                  <h3 className="font-heading text-xl font-bold text-[#0B2545]">
                    Your Details
                  </h3>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Let us know how to reach you.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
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
                      type="text"
                      required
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
                      type="tel"
                      required
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>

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
                      type="text"
                      placeholder="Enter your company name"
                      value={formData.company}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E5E7EB]" />

              {/* MACHINE DETAILS */}
              <div>
                <div className="mb-5 sm:mb-6">
                  <h3 className="font-heading text-xl font-bold text-[#0B2545]">
                    Machine Details
                  </h3>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Share the basic information about the machine you want to
                    sell.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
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
                      placeholder="Select machinery category"
                      onChange={handleDropdownChange}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="machine"
                      className="mb-2 block text-sm font-semibold text-[#1F2937]"
                    >
                      Machine Name / Model{" "}
                      <span className="text-[#FF7A00]">*</span>
                    </label>
                    <input
                      id="machine"
                      name="machine"
                      type="text"
                      required
                      placeholder="e.g. Haitian MA2000"
                      value={formData.machine}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="year"
                      className="mb-2 block text-sm font-semibold text-[#1F2937]"
                    >
                      Manufacturing Year
                    </label>
                    <input
                      id="year"
                      name="year"
                      type="number"
                      min="1950"
                      max={maxYear}
                      placeholder="e.g. 2020"
                      value={formData.year}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="condition"
                      className="mb-2 block text-sm font-semibold text-[#1F2937]"
                    >
                      Machine Condition{" "}
                      <span className="text-[#FF7A00]">*</span>
                    </label>
                    <CustomDropdown
                      id="condition"
                      name="condition"
                      value={formData.condition}
                      options={conditionOptions}
                      placeholder="Select machine condition"
                      onChange={handleDropdownChange}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-semibold text-[#1F2937]"
                    >
                      Expected Selling Price
                    </label>
                    <input
                      id="price"
                      name="price"
                      type="text"
                      placeholder="e.g. ₹5,00,000"
                      value={formData.price}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="location"
                      className="mb-2 block text-sm font-semibold text-[#1F2937]"
                    >
                      Machine Location <span className="text-[#FF7A00]">*</span>
                    </label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      required
                      placeholder="City, State"
                      value={formData.location}
                      onChange={handleChange}
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div className="mt-4 sm:mt-5">
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-[#1F2937]"
                  >
                    Additional Details
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    placeholder="Tell us more about the machine, specifications, running hours or any other relevant details..."
                    value={formData.message}
                    onChange={handleChange}
                    className={`${inputClasses} resize-none`}
                  />
                </div>
              </div>

              {/* ERROR MESSAGE */}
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
                className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-[#FF7A00] px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E96D00] hover:shadow-lg hover:shadow-[#FF7A00]/20 active:translate-y-0 active:bg-[#D96300] focus:outline-none focus:ring-2 focus:ring-[#FF7A00] focus:ring-offset-2"
              >
                Submit
                <ArrowUpRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
