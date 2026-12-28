
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type {
  MachineryCategory,
  MachineryProduct,
} from "@/data/machinery";
import {
  cloudinaryImageLoader,
  isCloudinaryImage,
} from "@/lib/image-optimization";

const WHATSAPP_NUMBER = "918825780534";
const PRODUCTS_PER_PAGE = 18;

const formatPrice = (price: string | number) => {
  const numericPrice =
    typeof price === "number"
      ? price
      : price.trim() !== ""
        ? Number(price)
        : NaN;

  if (!Number.isFinite(numericPrice)) {
    return String(price);
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericPrice);
};

function ProductCard({
  product,
  onImageClick,
}: {
  product: MachineryProduct;
  onImageClick: (product: MachineryProduct) => void;
}) {
  const isAvailable = product.status === "available";

  const message = `Hi, I'm interested in the ${product.name} listed on your website. Could you please share more details about its availability and pricing?`;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-xl border transition-all duration-300 hover:-translate-y-1 active:translate-y-0 ${
        isAvailable
          ? "border-[#E5E7EB] bg-white shadow-[0_3px_14px_rgba(11,37,69,0.07)] hover:border-[#CBD5E1] hover:shadow-[0_12px_35px_rgba(11,37,69,0.12)]"
          : "border-[#DCE2E9] bg-[#EEF1F5] shadow-[0_3px_14px_rgba(11,37,69,0.045)] hover:border-[#CBD5E1] hover:shadow-[0_10px_28px_rgba(11,37,69,0.08)]"
      }`}
    >
      {/* PRODUCT IMAGE */}
      <div className="group/image relative aspect-[5/4] overflow-hidden bg-[#F3F4F6] sm:aspect-[4/3]">
        <button
          type="button"
          onClick={() => onImageClick(product)}
          aria-label={`View full image of ${product.name}`}
          className="absolute inset-0 z-10 size-full cursor-pointer active:opacity-90"
        >
        <Image
  src={product.image}
  alt={product.name}
  loader={
    isCloudinaryImage(product.image)
      ? cloudinaryImageLoader
      : undefined
  }
  draggable={false}
  onDragStart={(event) => event.preventDefault()}
  fill
  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
  quality={85}
  className={`object-cover transition-transform duration-700 ease-out ${
    isAvailable
      ? "group-hover/image:scale-105"
      : "grayscale opacity-55"
  }`}
/>
        </button>
      </div>

      {/* PRODUCT DETAILS */}
      <div
        className={`flex flex-1 flex-col p-4 sm:p-6 ${
          isAvailable ? "bg-white" : "bg-[#EEF1F5]"
        }`}
      >
        {/* AVAILABILITY BADGE */}
        <div>
          {isAvailable ? (
            <span className="inline-flex items-center border border-[#2563EB]/20 bg-[#2563EB]/[0.06] px-2 py-1 font-body text-[11px] font-medium tracking-normal text-[#2563EB] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-[13px]">
              Available
            </span>
          ) : (
            <span className="inline-flex items-center border border-[#FF7A00]/25 bg-[#FF7A00]/[0.09] px-2 py-1 font-body text-[11px] font-medium tracking-normal text-[#C65D00] sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-[13px]">
              Out of Stock
            </span>
          )}
        </div>

        {/* PRODUCT NAME */}
        <h3
          className={`mt-4 min-h-[44px] font-heading text-base font-bold leading-snug tracking-[-0.02em] sm:min-h-[48px] sm:text-[19px] ${
            isAvailable ? "text-[#0B2545]" : "text-[#475569]"
          }`}
        >
          {product.name}
        </h3>

        {/* SPECIFICATIONS */}
        <div
          className={`mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-b pb-4 sm:mt-5 sm:gap-x-4 sm:gap-y-4 sm:pb-5 ${
            isAvailable ? "border-[#E5E7EB]" : "border-[#D8DEE7]"
          }`}
        >
          {product.specifications.map((specification, index) => (
            <div key={`${product.id}-${index}`} className="min-w-0">
              <p
                className={`truncate font-body text-xs font-semibold sm:text-[13px] ${
                  isAvailable ? "text-[#1F2937]" : "text-[#64748B]"
                }`}
              >
                {specification.value}
              </p>

              <p className="mt-1 font-body text-[10px] leading-snug text-[#94A3B8] sm:text-[11px]">
                {specification.label}
              </p>
            </div>
          ))}
        </div>

        {/* PRICE AND ENQUIRY */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <p
            className={`min-w-0 font-heading text-xl font-bold tracking-[-0.03em] sm:text-[22px] ${
              isAvailable ? "text-[#FF7A00]" : "text-[#94A3B8]"
            }`}
          >
            {formatPrice(product.price)}
          </p>

          {isAvailable ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#0B2545] bg-[#0B2545] px-4 py-2.5 font-body text-xs font-semibold text-white transition-all duration-300 hover:border-[#FF7A00] hover:bg-[#FF7A00] active:border-[#FF7A00] active:bg-[#FF7A00] sm:px-5 sm:text-sm"
            >
              Enquire

              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-label={`${product.name} is out of stock and unavailable for enquiry`}
              className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#E2E8F0] px-4 py-2.5 font-body text-xs font-semibold text-[#64748B] sm:px-5 sm:text-sm"
            >
              Enquire
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function MachineryCategoryPage({
  category,
}: {
  category?: MachineryCategory;
}) {
  const pageRef = useRef<HTMLElement | null>(null);

  const [selectedProduct, setSelectedProduct] =
    useState<MachineryProduct | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  // AVAILABLE PRODUCTS FIRST, SOLD PRODUCTS LAST
  const sortedProducts = [...(category?.products ?? [])].sort((a, b) => {
    const rank = (status: MachineryProduct["status"]) =>
      status === "available" ? 0 : 1;

    return rank(a.status) - rank(b.status);
  });

  // PAGINATION
  const totalPages = Math.ceil(
    sortedProducts.length / PRODUCTS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

  const currentProducts = sortedProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE
  );

  // RESET PAGE WHEN CATEGORY CHANGES
  useEffect(() => {
    setCurrentPage(1);
  }, [category?.href]);

  // BOTTOM-TO-TOP SCROLL REVEAL
  // Runs again when the displayed product page changes.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const elements = page.querySelectorAll<HTMLElement>("[data-reveal]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
            const element = entry.target as HTMLElement;

            element.classList.remove("translate-y-6", "opacity-0");
            element.classList.add("translate-y-0", "opacity-100");

            currentObserver.unobserve(element);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [category?.href, currentPage]);

  // LIGHTBOX ESCAPE AND BODY SCROLL
  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProduct]);

  // CATEGORY FALLBACK
  if (!category) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC] px-5 py-20">
        <div className="max-w-xl text-center">
          <h1 className="font-heading text-2xl font-bold text-[#0B2545]">
            Machinery category not found
          </h1>

          <p className="mt-3 font-body text-sm leading-6 text-[#475569]">
            The category data was not found. Check that the page imports the
            correct key from <code>data/machinery.ts</code>.
          </p>

          <Link
            href="/machinery"
            className="mt-6 inline-flex rounded-md bg-[#0B2545] px-5 py-3 font-body text-sm font-semibold text-white transition-colors hover:bg-[#FF7A00] active:bg-[#FF7A00]"
          >
            Back to Machinery
          </Link>
        </div>
      </main>
    );
  }

  // CHANGE PAGE
  const handlePageChange = (page: number) => {
  if (page < 1 || page > totalPages) return;

  setCurrentPage(page);

  requestAnimationFrame(() => {
    document.getElementById("machinery-products")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
};

  // PAGINATION NUMBERS
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const middleStart = Math.max(2, currentPage - 1);
    const middleEnd = Math.min(totalPages - 1, currentPage + 1);

    for (let page = middleStart; page <= middleEnd; page++) {
      pages.push(page);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  };

  return (
    <main ref={pageRef} className="overflow-hidden bg-white">
      {/* HERO SECTION - CONTACT PAGE DESIGN */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to right, black, transparent 90%)",
            WebkitMaskImage:
              "linear-gradient(to right, black, transparent 90%)",
          }}
        />

        <div className="relative mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:px-16 lg:py-20">
          {/* LEFT: HERO COPY */}
          <div
            data-reveal
            className="relative z-10 translate-y-6 opacity-0 transition-all duration-700 ease-out"
          >
            <p className="font-heading text-xs font-bold uppercase leading-relaxed tracking-[0.2em] text-[#FF7A00]">
              {category.name} / Keo Kartz
            </p>

            <h1 className="mt-5 max-w-[650px] font-heading text-4xl font-bold leading-[1.12] tracking-[-0.035em] text-white sm:text-5xl lg:text-[60px]">
              Explore Our{" "}
              <span className="text-[#FF7A00]">
                {category.name}.
              </span>
            </h1>

            <p className="mt-6 max-w-[560px] text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              {category.description}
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
  alt={`${category.name} machinery at Keo Kartz`}
  draggable={false}
  onDragStart={(event) => event.preventDefault()}
  width={1200}
  height={912}
  priority
  quality={85}
  sizes="(max-width: 1024px) 100vw, 620px"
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

      {/* PRODUCT COLLECTION */}
      <section 
       id="machinery-products" 
       className="bg-[#F8FAFC] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-[1280px]">
          {/* MAIN HEADING */}
          <div
            data-reveal
            className="mx-auto max-w-[850px] translate-y-6 text-center opacity-0 transition-all duration-700 ease-out"
          >
           <h2 className="whitespace-nowrap font-heading text-xl font-bold text-[#0B2545] sm:text-2xl lg:text-3xl">
  {category.name} Collection
</h2>
          </div>

          {/* PRODUCT GRID */}
          {sortedProducts.length > 0 ? (
            <>
              <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                {currentProducts.map((product, index) => (
                  <div
                    key={`${product.id}-${currentPage}`}
                    data-reveal
                    style={{
                      transitionDelay: `${Math.min(index * 70, 350)}ms`,
                    }}
                    className="h-full translate-y-6 opacity-0 transition-all duration-700 ease-out"
                  >
                    <ProductCard
                      product={product}
                      onImageClick={setSelectedProduct}
                    />
                  </div>
                ))}
              </div>

           
{/* PAGINATION */}
{totalPages > 1 && (
  <nav
    aria-label="Machinery product pages"
    className="mt-12 flex items-center justify-center gap-2 sm:mt-14 sm:gap-2.5"
  >
    {/* PREVIOUS ARROW */}
    <button
      type="button"
      onClick={() => handlePageChange(currentPage - 1)}
      disabled={currentPage === 1}
      aria-label="Previous page"
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border border-[#D9DEE5] bg-white text-[#0B2545] transition-all duration-300 hover:border-[#0B2545] hover:bg-[#0B2545] hover:text-white active:border-[#FF7A00] active:bg-[#FF7A00] active:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#D9DEE5] disabled:hover:bg-white disabled:hover:text-[#0B2545] sm:size-11"
    >
      <ArrowLeft size={18} />
    </button>

    {/* PAGE NUMBERS */}
    <div className="flex items-center gap-1.5 sm:gap-2">
      {getPageNumbers().map((page, index) =>
        typeof page === "number" ? (
          <button
            key={page}
            type="button"
            onClick={() => handlePageChange(page)}
            aria-label={`Go to page ${page}`}
            aria-current={
              currentPage === page ? "page" : undefined
            }
            className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border font-body text-xs font-semibold transition-all duration-300 sm:size-11 sm:text-sm ${
              currentPage === page
                ? "border-[#0B2545] bg-[#0B2545] text-white shadow-[0_3px_10px_rgba(11,37,69,0.16)]"
                : "border-[#D9DEE5] bg-white text-[#475569] hover:border-[#FF7A00] hover:bg-[#FF7A00] hover:text-white active:border-[#FF7A00] active:bg-[#FF7A00] active:text-white"
            }`}
          >
            {page}
          </button>
        ) : (
          <span
            key={`ellipsis-${index}`}
            className="px-1.5 font-body text-sm font-medium text-[#94A3B8]"
            aria-hidden="true"
          >
            ...
          </span>
        )
      )}
    </div>

    {/* NEXT ARROW */}
    <button
      type="button"
      onClick={() => handlePageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      aria-label="Next page"
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border border-[#0B2545] bg-[#0B2545] text-white transition-all duration-300 hover:border-[#FF7A00] hover:bg-[#FF7A00] active:border-[#FF7A00] active:bg-[#FF7A00] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#0B2545] disabled:hover:bg-[#0B2545] sm:size-11"
    >
      <ArrowRight size={18} />
    </button>
  </nav>
)}

            </>
          ) : (
            <div className="mt-10 rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-16 text-center">
              <p className="font-heading text-xl font-semibold text-[#0B2545]">
                Products coming soon
              </p>

              <p className="mt-2 font-body text-sm text-[#64748B]">
                Please contact our team for information about this category.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* IMAGE LIGHTBOX */}
{selectedProduct && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06172D]/90 p-4 backdrop-blur-sm sm:p-8"
    onClick={() => setSelectedProduct(null)}
    role="dialog"
    aria-modal="true"
    aria-label={`${selectedProduct.name} image preview`}
  >
    {/* CLOSE BUTTON */}
    <button
      type="button"
      onClick={() => setSelectedProduct(null)}
      aria-label="Close image preview"
      className="absolute right-5 top-5 z-20 grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#0B2545] active:bg-white active:text-[#0B2545] sm:right-8 sm:top-8"
    >
      <X size={22} />
    </button>

    {/* IMAGE CONTENT */}
    <div className="flex w-full max-w-[1100px] flex-col items-center">
      <div className="relative h-[70vh] w-full">
        <Image
          src={selectedProduct.image}
          alt={selectedProduct.name}
          loader={
            isCloudinaryImage(selectedProduct.image)
              ? cloudinaryImageLoader
              : undefined
          }
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
          fill
          sizes="(max-width: 768px) 100vw, 1100px"
          quality={85}
          className="object-contain"
          onClick={(event) => {
            const img = event.currentTarget;
            const rect = img.getBoundingClientRect();

            if (!img.naturalWidth || !img.naturalHeight) return;

            const scale = Math.min(
              rect.width / img.naturalWidth,
              rect.height / img.naturalHeight
            );

            const renderedWidth = img.naturalWidth * scale;
            const renderedHeight = img.naturalHeight * scale;

            const imageLeft =
              rect.left + (rect.width - renderedWidth) / 2;

            const imageTop =
              rect.top + (rect.height - renderedHeight) / 2;

            const clickedActualImage =
              event.clientX >= imageLeft &&
              event.clientX <= imageLeft + renderedWidth &&
              event.clientY >= imageTop &&
              event.clientY <= imageTop + renderedHeight;

            if (clickedActualImage) {
              event.stopPropagation();
            }
          }}
        />
      </div>

      <h3 className="mt-5 text-center font-heading text-lg font-semibold text-white sm:text-xl">
        {selectedProduct.name}
      </h3>
    </div>
  </div>
)}
    </main>
  );
}
