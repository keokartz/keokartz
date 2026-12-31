"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Injection Moulding",
    description:
      "Explore equipment for shaping a broad range of plastic components.",
    image: "/images/Injection-Moulding.png",
    imageAlt: "Injection moulding machinery",
    href: "/machinery/injection-moulding",
  },
  {
    name: "Blow Moulding",
    description:
      "Discover machinery for hollow plastic packaging applications.",
    image: "/images/Blow-Moulding.png",
    imageAlt: "Blow moulding machinery",
    href: "/machinery/blow-moulding",
  },
{
  name: "PET Blowing",
  description:
    "Explore machinery for producing PET bottles and containers from preforms.",
  image: "/images/PET-Blowing.png",
  imageAlt: "PET bottle blowing machinery for plastic bottle production",
  href: "/machinery/pet-blowing",
},
  {
    name: "Auxiliary Equipment",
    description: "Explore supporting systems for plastics processing lines.",
    image: "/images/Auxiliary-Equipment.png",
    imageAlt: "Auxiliary plastic processing equipment",
    href: "/machinery/auxiliary-equipment",
  },
  {
    name: "Genuine Parts",
    description: "Find genuine components and spare parts for your machinery.",
    image: "/images/Genuine-Parts.png",
    imageAlt: "Genuine machinery spare parts",
    href: "/machinery/genuine-parts",
  },
];

const TOTAL = categories.length;
const COPIES = 9;
const ITEMS = Array.from({ length: COPIES }, () => categories).flat();

const START_INDEX = TOTAL * 4;
const REBASE_SHIFT = TOTAL * 3;
const REBASE_BEFORE = TOTAL * 2;
const REBASE_AFTER = TOTAL * 7;

const AUTO_INTERVAL = 3800;
const USER_PAUSE = 9000;
const SCROLL_FALLBACK = 700;
const SLIDE_DURATION = 600;

export default function MachineryCategories() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Actual settled card and currently requested destination.
  const indexRef = useRef(START_INDEX);
  const targetIndexRef = useRef(START_INDEX);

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

  const repeatedItems = ITEMS;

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

  const getCardPosition = useCallback((index: number) => {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;

    if (!track || !card) return 0;

    return (
      card.getBoundingClientRect().left -
      track.getBoundingClientRect().left +
      track.scrollLeft
    );
  }, []);

  const getClosestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return indexRef.current;

    const trackLeft = track.getBoundingClientRect().left;
    const cards = Array.from(track.children) as HTMLElement[];

    let closestIndex = indexRef.current;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }, []);

  // Instantly reposition between identical copies.
  // Crucially, this does NOT use smooth scrolling.
  const jumpToCardInstant = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;

      const previousBehavior = track.style.scrollBehavior;
      const previousSnap = track.style.scrollSnapType;

      isNormalizingRef.current = true;

      // Disable both smooth scrolling and snapping for the loop reset.
      track.style.scrollBehavior = "auto";
      track.style.scrollSnapType = "none";

      track.scrollLeft = getCardPosition(index);

      // Force the browser to apply the new position immediately.
      void track.offsetWidth;

      indexRef.current = index;
      targetIndexRef.current = index;

      requestAnimationFrame(() => {
        track.style.scrollSnapType = previousSnap;
        track.style.scrollBehavior = previousBehavior;

        requestAnimationFrame(() => {
          isNormalizingRef.current = false;
        });
      });
    },
    [getCardPosition],
  );

  // Rebase only when approaching the outer copies.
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
    [jumpToCardInstant],
  );

  // Schedule the next slide after the current movement and interaction pause.
  const scheduleAutoSlideRef = useRef<(() => void) | null>(null);
  const moveToRef = useRef<((index: number) => void) | null>(null);

  const scheduleAutoSlide = useCallback(() => {
    clearAutoTimer();

    const pauseRemaining = Math.max(0, pauseUntilRef.current - Date.now());

    const intervalRemaining = Math.max(
      0,
      AUTO_INTERVAL - (Date.now() - lastMovementCompletedAtRef.current),
    );

    const delay = Math.max(pauseRemaining, intervalRemaining);

    autoTimerRef.current = setTimeout(() => {
      if (Date.now() < pauseUntilRef.current) {
        scheduleAutoSlide();
        return;
      }

      moveToRef.current?.(targetIndexRef.current + 1);
    }, delay);
  }, [clearAutoTimer]);

  scheduleAutoSlideRef.current = scheduleAutoSlide;

  // Move to a specific card using the same 600ms easing as Featured Equipment.
  const moveTo = useCallback(
    (requestedIndex: number) => {
      const track = trackRef.current;
      if (!track) return;

      const index = Math.max(0, Math.min(requestedIndex, ITEMS.length - 1));

      clearAutoTimer();
      cancelSlideAnimation();

      targetIndexRef.current = index;

      const startPosition = track.scrollLeft;
      const targetPosition = getCardPosition(index);
      const distance = targetPosition - startPosition;

      if (Math.abs(distance) < 1) {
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

          lastMovementCompletedAtRef.current = Date.now();
          scheduleAutoSlideRef.current?.();
        }
      };

      animationFrameRef.current = requestAnimationFrame(animate);
    },
    [clearAutoTimer, cancelSlideAnimation, getCardPosition],
  );

  moveToRef.current = moveTo;

  // Desktop arrow clicks reset the same 9-second interaction pause.
  const handleNavigation = useCallback(
    (direction: number) => {
      pauseUntilRef.current = Date.now() + USER_PAUSE;

      clearAutoTimer();

      // Count consecutive clicks from the current target.
      moveTo(targetIndexRef.current + direction);
    },
    [clearAutoTimer, moveTo],
  );

  // Called when a user or automatic slide has finished moving.
  const finishScrolling = useCallback(() => {
    if (isNormalizingRef.current) return;

    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    const settledIndex = getClosestIndex();

    indexRef.current = settledIndex;
    targetIndexRef.current = settledIndex;

    // Normalize silently at either end of the repeated track.
    normalizeLoop(settledIndex);

    lastMovementCompletedAtRef.current = Date.now();

    // Resume only after the correct interval or user pause.
    scheduleAutoSlide();
  }, [getClosestIndex, normalizeLoop, scheduleAutoSlide]);

  // Fallback for browsers without scrollend support.
  const handleScroll = useCallback(() => {
    if (isNormalizingRef.current) return;

    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
    }

    settleTimerRef.current = setTimeout(finishScrolling, SCROLL_FALLBACK);
  }, [finishScrolling]);

  // Set the initial visible category to category 1.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;

      track.style.scrollBehavior = "auto";
      track.scrollLeft = getCardPosition(START_INDEX);

      indexRef.current = START_INDEX;
      targetIndexRef.current = START_INDEX;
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
  ]);

  // Listen for completed movement.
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

  // Re-align the current card when the viewport changes size.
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

  // Pause autoplay while the user is touching or dragging the carousel.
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
      { threshold: 0.12 },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="machinery-categories"
      ref={sectionRef}
      className="overflow-hidden bg-[#F8FAFC] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-16">
        {/* Section heading */}
        <div
          className={`max-w-[760px] transition-all duration-700 ease-out motion-reduce:transition-none ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <p className="font-montserrat text-[11px] font-bold uppercase tracking-[0.17em] text-[#FF7A00]">
            Our Machinery
          </p>

          <h2 className="mt-4 font-montserrat text-3xl font-bold leading-tight text-[#0B2545] sm:text-4xl lg:text-[46px]">
            A Range Built Around{" "}
            <span className="text-[#FF7A00]">Your Process</span>
          </h2>
          <p className="mt-4 max-w-[590px] text-sm leading-7 text-[#4B5563] sm:text-base">
            Explore the equipment categories that support today's manufacturing
            requirements.
          </p>
        </div>

        {/* Carousel */}
        <div
          className={`relative mt-10 transition-all duration-700 delay-150 ease-out motion-reduce:transition-none ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {/* CATEGORY CAROUSEL STAGE */}
          <div className="rounded-2xl border border-[#E8EDF3] bg-[#F8FAFC] p-2 shadow-[0_10px_35px_rgba(11,37,69,0.06)] sm:rounded-[20px] sm:p-3">
            <div
              ref={trackRef}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-2 sm:py-4"
            >
              {repeatedItems.map((category, index) => (
                <Link
                  key={`${category.name}-${index}`}
                  href={category.href}
                  aria-label={`Explore ${category.name} machinery`}
                  className="group relative block h-[355px] w-[84%] shrink-0 snap-start overflow-hidden rounded-xl bg-[#0B2545] shadow-[0_5px_18px_rgba(11,37,69,0.16)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(11,37,69,0.22)] active:shadow-[0_14px_32px_rgba(11,37,69,0.22)] sm:h-[365px] sm:w-[48%] lg:h-[375px] lg:w-[32%]"
                >
                 <Image
  src={category.image}
  alt={category.imageAlt}
  fill
  loading="lazy"
  quality={85}
  sizes="(max-width: 640px) 84vw, (max-width: 1024px) 48vw, 32vw"
  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-active:scale-105"
/>

                  {/* Dark image overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06172D]/95 via-[#0B2545]/35 to-[#0B2545]/10" />

                  {/* Top row */}
                  <div className="absolute inset-x-5 top-5 flex items-center justify-between sm:inset-x-6 sm:top-6">
                    <span className="font-mono text-sm font-bold tracking-[0.08em] text-white">
                      {String((index % TOTAL) + 1).padStart(2, "0")}
                    </span>
                    <span className="grid size-10 place-items-center border border-white/50 bg-[#0B2545]/30 text-white transition-all duration-300 group-hover:border-[#FF7A00] group-hover:bg-[#FF7A00] group-active:border-[#FF7A00] group-active:bg-[#FF7A00]">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute inset-x-5 bottom-6 sm:inset-x-6 sm:bottom-7">
                    <span className="font-montserrat text-xs font-bold normal-case tracking-normal text-[#FF9A3D] sm:text-sm">
                      Explore Equipment
                    </span>

                    <h3 className="mt-3 font-montserrat text-xl font-bold leading-snug text-white sm:text-2xl">
                      {category.name}
                    </h3>

                    <p className="mt-2 max-w-[290px] text-xs leading-6 text-white/85 sm:text-[13px]">
                      {category.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Navigation controls — desktop only */}
          <div className="mt-5 hidden items-center justify-end gap-2 lg:flex">
            <button
              type="button"
              onClick={() => handleNavigation(-1)}
              aria-label="Previous category"
              className="grid size-11 cursor-pointer place-items-center rounded-md border border-[#D9DEE5] bg-white text-[#0B2545] transition-all duration-300 hover:border-[#0B2545] hover:bg-[#0B2545] hover:text-white active:border-[#0B2545] active:bg-[#0B2545] active:text-white"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => handleNavigation(1)}
              aria-label="Next category"
              className="grid size-11 cursor-pointer place-items-center rounded-md bg-[#0B2545] text-white transition-all duration-300 hover:bg-[#FF7A00] active:bg-[#FF7A00]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
