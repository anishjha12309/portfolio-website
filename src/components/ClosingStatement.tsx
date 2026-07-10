"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Serif-italic accent words get emphasised as they brighten.
const STATEMENT =
  "From pipeline to pixel — I build products that ship. Fast. Reliable. Measured. RAG systems, real-time dashboards, interfaces with soul. Performance, clarity, and results.";
const ACCENTS = new Set(["ship.", "Reliable.", "soul.", "results."]);

export default function ClosingStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const text = textRef.current;
    if (!section || !text) return;

    const words = text.querySelectorAll<HTMLElement>("[data-word]");
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      gsap.set(words, { opacity: 1 });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.set(words, { opacity: 0.14 });
      gsap.to(words, {
        opacity: 1,
        ease: "none",
        stagger: 0.5,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const words = STATEMENT.split(" ");

  return (
    <section
      ref={sectionRef}
      aria-label="Closing statement"
      className="relative bg-canvas"
      style={{ height: "230vh" }}
    >
      <div className="sticky top-0 flex h-screen items-center">
        <div className="shell">
          <p
            ref={textRef}
            className="mx-auto max-w-5xl text-center font-light leading-[1.22] tracking-tightest text-ink"
            style={{ fontSize: "clamp(1.9rem, 4.6vw, 3.8rem)" }}
          >
            {words.map((w, i) => (
              <span key={i} className="inline-block">
                <span
                  data-word
                  className={`inline-block ${
                    ACCENTS.has(w) ? "font-serif italic text-bright" : ""
                  }`}
                >
                  {w}
                </span>
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
