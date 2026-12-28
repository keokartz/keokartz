"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import {
  cloudinaryImageLoader,
  isCloudinaryImage,
} from "@/lib/image-optimization";

const WHATSAPP_NUMBER = "918825780534";

type Machine = {
  id: string;
  name: string;
  category: string;
  categoryHref: string;
  image: string;
  price: string | number;
  specifications: {
    label: string;
    value: string;
  }[];
};

const MOBILE_AUTO_INTERVAL = 5000;
const DESKTOP_AUTO_INTERVAL = 5000;
const USER_PAUSE = 9000;
const SLIDE_DURATION = 600;
const SCROLL_FALLBACK = 700;

const formatPrice = (price: string | number) => {
  const numericPrice =
    typeof price === "number"
      ? price
      : price.trim() !== ""
        ? Number(price)
        : NaN;

  if (!Number.isFinite(numericPrice)) return String(price);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericPrice);
};

export default function FeaturedEquipment({
  machines,
}: {
  machines: Machine[];
}) {
const { TOTAL, ITEMS, START_INDEX, REBASE_SHIFT, REBASE_BEFORE, REBASE_AFTER } =
  useMemo(() => {
    const total = machines.length;
    const loopEnabled = total > 1;
    const copies = loopEnabled ? 9 : 1;

    return {
      TOTAL: total,
      ITEMS: Array.from({ length: copies }, () => machines).flat(),

      // Start at the beginning of the fifth copy.
      START_INDEX: loopEnabled ? total * 4 : 0,

      // Rebase by three complete copies.
      REBASE_SHIFT: loopEnabled ? total * 3 : 0,
      REBASE_BEFORE: loopEnabled ? total * 2 : 0,
      REBASE_AFTER: loopEnabled ? total * 7 : 0,
    };
  }, [machines]);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const [selectedMachine, setSelectedMachine] =
    useState<Machine | null>(null);

  // Carousel positions.
  const indexRef = useRef(START_INDEX);
  const targetIndexRef = useRef(START_INDEX);
  const autoIndexRef = useRef(START_INDEX);

  // Timer references.
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animation references.
  const animationFrameRef = useRef<number | null>(null);
  const previousSnapRef = useRef("");

  // Interaction and loop references.
  const pauseUntilRef = useRef(0);
  const lastMovementCompletedAtRef = useRef(0);
  const isNormalizingRef = useRef(false);

  const scheduleAutoSlideRef = useRef<(() => void) | null>(null);
  const moveToRef = useRef<((index: number) => void) | null>(null);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const cancelSlideAnimation = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    const track = trackRef.current;

    if (track && previousSnapRef.current) {
      track.style.scrollSnapType = previousSnapRef.current;
      previousSnapRef.current = "";
    }
  }, []);

  const getAutoInterval = useCallback(() => {
    return window.matchMedia("(max-width: 639px)").matches
      ? MOBILE_AUTO_INTERVAL
      : DESKTOP_AUTO_INTERVAL;
  }, []);

  const getCardPosition = useCallback((index: number) => {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;

    if (!track || !card) return 0;

    const cardLeft =
      card.getBoundingClientRect().left -
      track.getBoundingClientRect().left +
      track.scrollLeft;

    // Center cards on mobile; keep the existing left alignment on larger screens.
    if (window.matchMedia("(max-width: 639px)").matches) {
      return cardLeft - (track.clientWidth - card.offsetWidth) / 2;
    }

    return cardLeft;
  }, []);

 const getClosestIndex = useCallback(() => {
  const track = trackRef.current;
  if (!track) return indexRef.current;

  const isMobile = window.matchMedia("(max-width: 639px)").matches;

  const trackRect = track.getBoundingClientRect();

  // Mobile cards are centered; desktop cards are left-aligned.
  const targetPosition = isMobile
    ? trackRect.left + track.clientWidth / 2
    : trackRect.left;

  const cards = Array.from(track.children) as HTMLElement[];

  let closestIndex = indexRef.current;
  let closestDistance = Infinity;

  cards.forEach((card, index) => {
    const cardRect = card.getBoundingClientRect();

    const cardPosition = isMobile
      ? cardRect.left + cardRect.width / 2
      : cardRect.left;

    const distance = Math.abs(cardPosition - targetPosition);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}, []);

  // Instantly reposition between identical copies.
  const jumpToCardInstant = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;

      const previousBehavior = track.style.scrollBehavior;
      const previousSnap = track.style.scrollSnapType;

      isNormalizingRef.current = true;

      track.style.scrollBehavior = "auto";
      track.style.scrollSnapType = "none";

      track.scrollLeft = getCardPosition(index);

      void track.offsetWidth;

      indexRef.current = index;
      targetIndexRef.current = index;
      autoIndexRef.current = index;

      requestAnimationFrame(() => {
        track.style.scrollSnapType = previousSnap;
        track.style.scrollBehavior = previousBehavior;

        requestAnimationFrame(() => {
          isNormalizingRef.current = false;
        });
      });
    },
    [getCardPosition]
  );

  // Rebase before reaching the outer copies.
  const normalizeLoop = useCallback(
    (currentIndex: number) => {
      let newIndex = currentIndex;

      if (currentIndex < REBASE_BEFORE) {
        newIndex = currentIndex + REBASE_SHIFT;
      } else if (currentIndex >= REBASE_AFTER) {
        newIndex = currentIndex - REBASE_SHIFT;
      }

      if (newIndex !== currentIndex) {
        jumpToCardInstant(newIndex);
      }
    },
    [jumpToCardInstant, REBASE_BEFORE, REBASE_AFTER, REBASE_SHIFT]
  );

  // Schedule the next automatic forward movement.
  const scheduleAutoSlide = useCallback(() => {
  clearAutoTimer();

  if (TOTAL <= 1) return;

    const pauseRemaining = Math.max(
      0,
      pauseUntilRef.current - Date.now()
    );

    const intervalRemaining = Math.max(
      0,
      getAutoInterval() -
        (Date.now() - lastMovementCompletedAtRef.current)
    );

    const delay = Math.max(pauseRemaining, intervalRemaining);

    autoTimerRef.current = setTimeout(() => {
      if (Date.now() < pauseUntilRef.current) {
        scheduleAutoSlide();
        return;
      }

      // Autoplay always advances exactly one card forward from
      // the currently settled card, regardless of the last swipe direction.
      const nextAutoIndex = targetIndexRef.current + 1;

      autoIndexRef.current = nextAutoIndex;
      moveToRef.current?.(nextAutoIndex);
    }, delay);
  }, [clearAutoTimer, getAutoInterval, TOTAL]);

  scheduleAutoSlideRef.current = scheduleAutoSlide;

  // Move to a particular card using a controlled animation.
  const moveTo = useCallback(
    (requestedIndex: number) => {
      const track = trackRef.current;
      if (!track) return;

      const index = Math.max(
        0,
        Math.min(requestedIndex, ITEMS.length - 1)
      );

      clearAutoTimer();
      cancelSlideAnimation();

      targetIndexRef.current = index;

      const startPosition = track.scrollLeft;
      const targetPosition = getCardPosition(index);
      const distance = targetPosition - startPosition;

     if (Math.abs(distance) < 1) {
  indexRef.current = index;
  targetIndexRef.current = index;
  autoIndexRef.current = index;

  normalizeLoop(index);

  lastMovementCompletedAtRef.current = Date.now();
  scheduleAutoSlideRef.current?.();
  return;
}

      previousSnapRef.current = track.style.scrollSnapType;
      track.style.scrollSnapType = "none";

      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / SLIDE_DURATION, 1);

        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        track.scrollLeft = startPosition + distance * eased;

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animate);
       } else {
  track.scrollLeft = targetPosition;

  animationFrameRef.current = null;

  track.style.scrollSnapType = previousSnapRef.current;
  previousSnapRef.current = "";

  // Record the card that the animation has reached.
  indexRef.current = index;
  targetIndexRef.current = index;
  autoIndexRef.current = index;

  // Rebase immediately when approaching either end.
  // The destination contains the exact same repeated cards.
  normalizeLoop(index);

  lastMovementCompletedAtRef.current = Date.now();

  scheduleAutoSlideRef.current?.();
}
      };

      animationFrameRef.current = requestAnimationFrame(animate);
    },
    [
  clearAutoTimer,
  cancelSlideAnimation,
  getCardPosition,
  ITEMS,
  normalizeLoop,
]
  );

  moveToRef.current = moveTo;

  // Arrow clicks reset the full 9-second pause.
  const handleNavigation = useCallback(
    (direction: number) => {
      pauseUntilRef.current = Date.now() + USER_PAUSE;

      clearAutoTimer();

      const nextIndex = targetIndexRef.current + direction;

      if (direction > 0) {
        autoIndexRef.current = Math.max(
          autoIndexRef.current,
          nextIndex
        );
      }

      moveTo(nextIndex);
    },
    [clearAutoTimer, moveTo]
  );

  // Called after manual scrolling has finished.
  const finishScrolling = useCallback(() => {
    if (isNormalizingRef.current) return;

    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    const settledIndex = getClosestIndex();

    indexRef.current = settledIndex;
    targetIndexRef.current = settledIndex;

    // A manual swipe in either direction becomes the new forward starting point.
    // The next autoplay movement will always be settledIndex + 1.
    autoIndexRef.current = settledIndex;

    lastMovementCompletedAtRef.current = Date.now();

    normalizeLoop(settledIndex);
    scheduleAutoSlide();
  }, [getClosestIndex, normalizeLoop, scheduleAutoSlide]);

  // Fallback for browsers without scrollend support.
  const handleScroll = useCallback(() => {
    if (isNormalizingRef.current) return;

    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
    }

    settleTimerRef.current = setTimeout(
      finishScrolling,
      SCROLL_FALLBACK
    );
  }, [finishScrolling]);

  // Set the initial visible machine to machine 1.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;

      track.style.scrollBehavior = "auto";
      track.scrollLeft = getCardPosition(START_INDEX);

      indexRef.current = START_INDEX;
      targetIndexRef.current = START_INDEX;
      autoIndexRef.current = START_INDEX;

      lastMovementCompletedAtRef.current = Date.now();

      scheduleAutoSlide();
    });

    return () => {
      cancelAnimationFrame(frame);
      clearAutoTimer();
      cancelSlideAnimation();

      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
      }
    };
  }, [
    getCardPosition,
    scheduleAutoSlide,
    clearAutoTimer,
    cancelSlideAnimation,
    START_INDEX,
  ]);
  // Pause autoplay when the browser tab/app is hidden.
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearAutoTimer();
        cancelSlideAnimation();

        if (settleTimerRef.current) {
          clearTimeout(settleTimerRef.current);
          settleTimerRef.current = null;
        }

        // If the tab becomes hidden mid-animation, settle on the nearest
        // card so returning never resumes from a half-finished position.
        const currentIndex = getClosestIndex();
        indexRef.current = currentIndex;
        targetIndexRef.current = currentIndex;
        autoIndexRef.current = currentIndex;
        normalizeLoop(currentIndex);

        return;
      }

      const currentIndex = getClosestIndex();

      indexRef.current = currentIndex;
      targetIndexRef.current = currentIndex;
      autoIndexRef.current = currentIndex;

      lastMovementCompletedAtRef.current = Date.now();

      scheduleAutoSlide();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [
    clearAutoTimer,
    cancelSlideAnimation,
    getClosestIndex,
    normalizeLoop,
    scheduleAutoSlide,
  ]);

  // Listen for completed scrolling.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    track.addEventListener("scrollend", finishScrolling);

    return () => {
      track.removeEventListener("scroll", handleScroll);
      track.removeEventListener("scrollend", finishScrolling);

      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
      }
    };
  }, [handleScroll, finishScrolling]);

  // Keep the current card aligned after viewport resizing.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const observer = new ResizeObserver(() => {
      if (!isNormalizingRef.current) {
        jumpToCardInstant(indexRef.current);
      }
    });

    observer.observe(track);

    return () => observer.disconnect();
  }, [jumpToCardInstant]);

  // Pause autoplay while the user holds or interacts with the carousel.
  const handlePointerDown = useCallback(() => {
    cancelSlideAnimation();
    clearAutoTimer();
  }, [cancelSlideAnimation, clearAutoTimer]);

  const handlePointerRelease = useCallback(() => {
    pauseUntilRef.current = Date.now() + USER_PAUSE;
    lastMovementCompletedAtRef.current = Date.now();
    scheduleAutoSlide();
  }, [scheduleAutoSlide]);

  // Reveal the section when it enters the viewport.
  // Uses the same bottom-to-top reveal pattern as WhyChooseUs.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Close lightbox using Escape and prevent background scrolling.
  useEffect(() => {
    if (!selectedMachine) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedMachine(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedMachine]);

  return (
    <section
      id="featured-equipment"
      ref={sectionRef}
      className="overflow-hidden bg-white py-12 sm:py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-16 xl:px-20">

        {/* SECTION INTRO */}
        <div
          className={`flex flex-col justify-between gap-5 transition-all duration-700 ease-out motion-reduce:transition-none sm:flex-row sm:items-end sm:gap-6 ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <div className="max-w-[760px]">
            <span className="font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF7A00] sm:text-[11px]">
              Featured Machinery
            </span>

          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-[-0.04em] text-[#0B2545] sm:mt-4 sm:text-4xl lg:text-[46px]">
  Explore Our{" "}
  <span className="text-[#FF7A00]">Machinery Range.</span>
</h2>
            <p className="mt-3 max-w-[590px] font-body text-[13px] leading-6 text-[#475569] sm:mt-4 sm:text-base sm:leading-7">
              Explore our selection of quality machinery and equipment
              for your manufacturing requirements.
            </p>
          </div>
        </div>

        {/* PRODUCT CAROUSEL */}
        <div
          className={`relative mt-8 transition-all duration-700 delay-150 ease-out motion-reduce:transition-none sm:mt-12 ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {/* CAROUSEL STAGE */}
          <div className="rounded-2xl border border-[#E8EDF3] bg-[#F8FAFC] p-2 shadow-[0_10px_35px_rgba(11,37,69,0.06)] sm:rounded-[20px] sm:p-3">
            <div
              ref={trackRef}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-2 sm:py-4"
            >
            {ITEMS.map((machine, index) => {
              const message = `Hi, I'm interested in the ${machine.name} listed on your website. Could you please share more details about its availability and pricing?`;

              const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

              return (
                <article
                  key={`${machine.id}-${index}`}
                  className="flex h-full w-[84%] shrink-0 snap-center flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_3px_14px_rgba(11,37,69,0.07)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CBD5E1] hover:shadow-[0_12px_35px_rgba(11,37,69,0.12)] sm:w-[47%] sm:snap-start lg:w-[32%]"
                >
                  {/* IMAGE */}
                  <div className="group/image relative aspect-[5/4] overflow-hidden bg-[#F3F4F6] sm:aspect-[4/3]">
                    <button
                      type="button"
                      onClick={() => setSelectedMachine(machine)}
                      aria-label={`View full image of ${machine.name}`}
                      className="absolute inset-0 z-10 block size-full cursor-pointer"
                    >
                     <Image
  src={machine.image}
  alt={machine.name}
  loader={
    isCloudinaryImage(machine.image)
      ? cloudinaryImageLoader
      : undefined
  }
  fill
  draggable={false}
  onDragStart={(event) => event.preventDefault()}
  sizes="(max-width: 640px) 84vw, (max-width: 1024px) 47vw, 32vw"
  quality={85}
  className="cursor-pointer object-cover transition-transform duration-700 ease-out group-hover/image:scale-105"
/>
                    </button>
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="flex flex-1 flex-col p-4 sm:p-6">

                    {/* CATEGORY */}
                    <Link
                      href={machine.categoryHref}
                      className="group/category inline-flex w-fit items-center gap-1 border border-[#2563EB]/20 bg-[#2563EB]/[0.06] px-2 py-1 font-body text-[11px] font-medium tracking-normal text-[#2563EB] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white active:border-[#2563EB] active:bg-[#2563EB] active:text-white sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-[13px]"
                    >
                      {machine.category}
                    </Link>

                    {/* MACHINE NAME */}
                    <h3 className="mt-3 min-h-[44px] font-heading text-[16px] font-bold leading-snug tracking-[-0.02em] text-[#0B2545] sm:min-h-[48px] sm:text-[19px]">
                      {machine.name}
                    </h3>

                    {/* SPECIFICATIONS */}
                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-b border-[#E5E7EB] pb-4 sm:mt-5 sm:gap-x-4 sm:gap-y-4 sm:pb-5">
                      {machine.specifications.map((specification, specIndex) => (
                        <div
                          key={`${machine.id}-${specIndex}`}
                          className="min-w-0"
                        >
                          <p className="truncate font-body text-[12px] font-semibold text-[#1F2937] sm:text-[13px]">
                            {specification.value}
                          </p>

                          <p className="mt-1 font-body text-[10px] leading-snug text-[#64748B] sm:text-[11px]">
                            {specification.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* PRICE AND ENQUIRY */}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-5 sm:gap-3">
                      <div className="min-w-0">
                        <p className="font-heading text-[20px] font-bold tracking-[-0.03em] text-[#FF7A00] sm:text-[22px]">
                          {formatPrice(machine.price)}
                        </p>
                      </div>

                      {/* WHATSAPP ENQUIRY */}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#0B2545] bg-[#0B2545] px-4 py-2.5 font-body text-xs font-semibold tracking-normal text-white transition-all duration-300 hover:border-[#FF7A00] hover:bg-[#FF7A00] active:border-[#FF7A00] active:bg-[#FF7A00] sm:px-5 sm:py-2.5 sm:text-sm"
                      >
                        Enquire
                        <ArrowUpRight
                          size={15}
                          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-active:-translate-y-0.5 group-active:translate-x-0.5"
                        />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
          </div>

          {/* DESKTOP CAROUSEL CONTROLS */}
         {TOTAL > 1 && (
  <div className="mt-4 hidden items-center justify-end gap-2 sm:mt-5 lg:flex">
            <button
              type="button"
              onClick={() => handleNavigation(-1)}
              aria-label="Previous machinery"
              className="grid size-10 cursor-pointer place-items-center rounded-md border border-[#D9DEE5] bg-white text-[#0B2545] transition-all duration-300 hover:border-[#0B2545] hover:bg-[#0B2545] hover:text-white sm:size-11"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => handleNavigation(1)}
              aria-label="Next machinery"
              className="grid size-10 cursor-pointer place-items-center rounded-md bg-[#0B2545] text-white transition-all duration-300 hover:bg-[#FF7A00] sm:size-11"
            >
              <ArrowRight size={18} />
            </button>
          </div>
          )}
        </div>
      </div>

      {/* IMAGE LIGHTBOX */}
      {selectedMachine && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06172D]/90 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setSelectedMachine(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedMachine.name} image preview`}
        >
          {/* CLOSE BUTTON */}
          <button
            type="button"
            onClick={() => setSelectedMachine(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 z-20 grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#0B2545] sm:right-8 sm:top-8"
          >
            <X size={22} />
          </button>

          {/* IMAGE CONTENT */}
          <div className="flex w-full max-w-[1100px] flex-col items-center">
            <div className="relative h-[70vh] w-full">
              <Image
  src={selectedMachine.image}
  alt={selectedMachine.name}
  loader={
    isCloudinaryImage(selectedMachine.image)
      ? cloudinaryImageLoader
      : undefined
  }
  fill
  draggable={false}
  onDragStart={(event) => event.preventDefault()}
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
              {selectedMachine.name}
            </h3>
          </div>
        </div>
      )}
    </section>
  );
}