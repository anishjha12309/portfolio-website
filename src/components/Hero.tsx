"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import AtmosphereBackdrop from "./AtmosphereBackdrop";

const LEFT_NAV = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
];
const RIGHT_NAV = [
  { label: "Experience", href: "#experience" },
  { label: "Stats", href: "#stats" },
  { label: "Contact", href: "#contact" },
];

const SERIF_WORD = "Full-Stack";

export default function Hero() {
  const lettersRef = useRef<HTMLSpanElement>(null);
  const secondLineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const el = lettersRef.current;
    const secondLine = secondLineRef.current;
    if (!el || !secondLine) return;

    const letters = el.querySelectorAll<HTMLElement>("[data-letter]");
    if (prefersReduced) {
      gsap.set([...letters, secondLine], {
        opacity: 1,
        scale: 1,
        filter: "blur(0px)",
      });
      return;
    }

    // Cinematic blur-focus: no vertical movement — the type starts soft,
    // slightly oversized and dim, then resolves into sharp focus.
    const ctx = gsap.context(() => {
      gsap.fromTo(
        letters,
        { opacity: 0, scale: 1.04, filter: "blur(14px)" },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "power2.out",
          stagger: 0.035,
          delay: 0.15,
        }
      );
      gsap.fromTo(
        secondLine,
        { opacity: 0, scale: 1.03, filter: "blur(12px)" },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "power2.out",
          delay: 0.45,
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden"
    >
      <AtmosphereBackdrop variant="sky" priority overlay="light" />

      {/* Upper-right micro-phrases */}
      <div className="absolute right-6 top-[20%] z-10 text-right text-[15px] leading-[1.5] tracking-eyebrow text-ink/80 md:right-16">
        <p>
          <span className="font-serif italic text-bright">Backend</span> Depth
        </p>
        <p>
          Frontend <span className="font-serif italic text-bright">Polish</span>
        </p>
      </div>

      {/*
        Floating role badges. To avoid colliding with the vertically-centered
        anchor-nav columns (which live in the ~40–58% vertical band at the shell
        edges), the two SIDE badges are confined to a lower band (72%) and the
        two CENTER badges to the top/lower-center — nav and badges therefore
        occupy disjoint vertical bands at every width from 1280px to 2560px.
      */}
      <FloatingBadge className="left-1/2 top-[14%] -translate-x-1/2" delay={0}>
        Available for Work
      </FloatingBadge>
      <FloatingBadge className="left-6 top-[72%] md:left-16" delay={0.6}>
        Full-Stack Engineer
      </FloatingBadge>
      <FloatingBadge className="right-6 top-[72%] md:right-24" delay={1.1}>
        AI Product Builder
      </FloatingBadge>
      <FloatingBadge
        className="left-1/2 top-[84%] -translate-x-1/2"
        delay={0.3}
      >
        Faridabad, India
      </FloatingBadge>

      {/* Centered headline + mid-height anchor nav */}
      <div className="relative z-10 flex flex-1 items-center">
        <div className="shell w-full">
          <div className="relative flex items-center justify-between gap-4">
            {/* Left anchor group */}
            <nav
              aria-label="Section navigation"
              className="hidden shrink-0 flex-col gap-3 text-[15px] tracking-eyebrow text-ink/85 md:flex"
            >
              {LEFT_NAV.map((n) => (
                <a key={n.label} href={n.href} className="link-underline">
                  {n.label}
                </a>
              ))}
            </nav>

            {/* Display headline */}
            <h1 className="mx-auto text-center leading-[0.92] tracking-hero">
              <span
                ref={lettersRef}
                className="block font-serif italic text-bright"
                style={{ fontSize: "clamp(3.2rem, 11vw, 8.5rem)" }}
                aria-label={SERIF_WORD}
              >
                {SERIF_WORD.split("").map((ch, i) => (
                  <span
                    key={i}
                    data-letter
                    aria-hidden="true"
                    className="inline-block"
                    style={{ transformOrigin: "50% 100%" }}
                  >
                    {ch === "-" ? "‑" : ch}
                  </span>
                ))}
              </span>
              <span
                ref={secondLineRef}
                className="mt-1 block font-sans font-light text-ink"
                style={{ fontSize: "clamp(2.6rem, 8.5vw, 6.5rem)" }}
              >
                Engineer
              </span>
            </h1>

            {/* Right anchor group */}
            <nav
              aria-label="Section navigation"
              className="hidden shrink-0 flex-col items-end gap-3 text-[15px] tracking-eyebrow text-ink/85 md:flex"
            >
              {RIGHT_NAV.map((n) => (
                <a key={n.label} href={n.href} className="link-underline">
                  {n.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom row: signature / scroll cue / tagline */}
      <div className="relative z-10 pb-10">
        <div className="shell grid grid-cols-1 items-end gap-8 md:grid-cols-3">
          {/* Signature bottom-left */}
          <div className="order-2 md:order-1">
            <p
              className="leading-[0.95] tracking-tightest text-ink"
              style={{ fontSize: "clamp(1.9rem, 4vw, 3rem)" }}
            >
              Anish Kumar{" "}
              <span className="font-serif italic text-bright">Jha</span>
              <span className="ml-3 align-super text-[14px] tracking-eyebrow text-ink/60">
                2026
              </span>
            </p>
          </div>

          {/* Spacer to preserve 3-column grid alignment */}
          <div className="order-3 hidden md:order-2 md:block" aria-hidden />

          {/* Tagline bottom-right */}
          <p className="order-1 max-w-sm justify-self-start text-[15px] leading-[1.5] text-ink/85 md:order-3 md:justify-self-end md:text-right">
            I&apos;m a full-stack engineer who ships end-to-end products — from
            pgvector RAG pipelines and real-time microservices to sub-1.2s,
            animation-rich interfaces. I believe great engineering disappears
            into the experience: fast, reliable, and quietly well-built.
          </p>
        </div>
      </div>
    </section>
  );
}

function FloatingBadge({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <span className={`absolute z-10 hidden lg:block ${className}`}>
      <span
        className="inline-block select-none rounded-[4px] border border-hairline bg-canvas/30 px-3 py-1.5 text-[13px] tracking-eyebrow text-ink/80 backdrop-blur-sm"
        style={{ animation: `heroFloat 7s ease-in-out ${delay}s infinite` }}
      >
        {children}
      </span>
    </span>
  );
}
