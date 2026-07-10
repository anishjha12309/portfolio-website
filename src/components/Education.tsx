"use client";

import Image from "next/image";
import { useReveal } from "@/lib/useReveal";

export default function Education() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="education" ref={ref} className="relative py-24 md:py-32">
      <div className="shell grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        {/* Portrait */}
        <div className="reveal">
          {/* Decorative navigation arrows (non-interactive, echoing reference) */}
          <div
            aria-hidden
            className="mb-6 flex gap-3 text-ink/40"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline">
              ←
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline">
              →
            </span>
          </div>
          <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-[8px] border border-hairline">
            <Image
              src="/images/img-21.png"
              alt="Painterly portrait of a craftsperson at rest in a workshop."
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Quote */}
        <div>
          <p className="eyebrow reveal mb-8">
            <span className="text-accent">✦</span> My Foundation
          </p>
          <blockquote
            className="reveal font-light leading-[1.3] tracking-tightest text-ink"
            style={{ fontSize: "clamp(1.5rem, 3vw, 2.4rem)" }}
          >
            “Four years of CSE taught me the fundamentals; three internships and
            a handful of side-projects taught me how to{" "}
            <span className="font-serif italic text-bright">
              actually ship.
            </span>{" "}
            The degree gave me the theory — the projects gave me the instincts.”
          </blockquote>
          <p className="reveal mt-8 text-[15px] leading-[1.55] text-ink/60">
            B.Tech, Computer Science &amp; Engineering — Maharaja Agrasen
            Institute of Technology, Rohini, Delhi&nbsp;·&nbsp;CGPA
            8.5&nbsp;·&nbsp;2022–2026
          </p>
        </div>
      </div>
    </section>
  );
}
