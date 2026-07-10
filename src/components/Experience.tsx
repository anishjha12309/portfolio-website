"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReveal } from "@/lib/useReveal";

const STEPS = [
  {
    title: "2022 — Started B.Tech CSE",
    body: "Began a Computer Science & Engineering degree at Maharaja Agrasen Institute of Technology, Delhi.",
  },
  {
    title: "Jun 2024 — Software Developer Intern, TBP Labs",
    body: "Engineered the 20+ page Phloz marketing platform with Next.js, GSAP, and Framer Motion, hitting sub-1.2s LCP and 95+ Lighthouse scores.",
  },
  {
    title: "2024–2025 — TypeScript Migration & Workflow Builder",
    body: "Led a 10,000+ line TypeScript migration and built a drag-and-drop conversational workflow builder on React Flow — directly driving a 10% increase in recurring revenue.",
  },
  {
    title: "Nov 2025 — Vibe Analyzer",
    body: "Shipped a mood-classification tool that pairs YouTube videos with Spotify tracks, with per-IP rate limiting and an LRU cache to stay within API quotas.",
  },
  {
    title: "Dec 2025 — CodeContext",
    body: "Architected a RAG code-intelligence engine on Next.js and Supabase (pgvector), with fault-tolerant indexing across three AI providers.",
  },
  {
    title: "Jan 2026 — Full Stack Intern, WiredLeap",
    body: "Owned the OSINT Twitter pipeline for a Bangalore Police-deployed surveillance platform and built a real-time crowd-density dashboard, cutting bundle size 24% and TTI by 1.1s.",
  },
  {
    title: "May 2026 — Reflect, and Graduating",
    body: "Built a multi-agent research tool with parallel search and automatic LLM failover — while finishing my B.Tech with an 8.5 CGPA and opening up for full-time roles.",
  },
];

export default function Experience() {
  const ref = useReveal<HTMLElement>();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="experience" ref={ref} className="relative py-16 sm:py-24 md:py-40">
      <div className="shell">
        {/* Centered heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow reveal mb-8 justify-center">
            <span className="text-accent">✦</span> My Work Plan
          </p>
          <h2
            className="reveal font-light leading-[1.05] tracking-tightest text-ink"
            style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}
          >
            How I{" "}
            <span className="font-serif italic text-bright">Actually</span> Got
            Here, In{" "}
            <span className="font-serif italic text-bright">7 Steps</span>
          </h2>
        </div>

        {/* Accordion */}
        <div className="mx-auto mt-10 max-w-3xl md:mt-16">
          {STEPS.map((s, idx) => {
            const isOpen = open === idx;
            return (
              <div key={idx} className="reveal border-t border-hairline">
                <button
                  onClick={() => setOpen(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 py-6 text-left sm:gap-5"
                >
                  <span className="font-serif text-[15px] italic text-ink/50">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`flex-1 text-[19px] tracking-tightest transition-colors md:text-[22px] ${
                      isOpen ? "text-bright" : "text-ink/80"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span
                    aria-hidden
                    className={`text-[22px] text-ink/60 transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-7 pl-6 text-[16px] leading-[1.6] text-ink/65 sm:pl-10">
                        {s.body}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <div className="border-t border-hairline" />

          {/* Closing paragraph + CTA */}
          <p className="reveal mx-auto mt-14 max-w-2xl text-center text-[17px] leading-[1.6] text-ink/70">
            This timeline is how I actually learned — by shipping. Performance
            lessons from Phloz shaped the dashboards at WiredLeap; that dashboard
            work fed directly into the RAG architecture behind CodeContext. Every
            step built the next one.
          </p>
          <div className="reveal mt-10 flex justify-center">
            <a
              href="mailto:anish77jha@gmail.com"
              className="group inline-flex items-center gap-3 border-b border-hairline pb-2 font-serif text-[18px] italic text-bright"
            >
              Let&apos;s Build the Next Step
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
