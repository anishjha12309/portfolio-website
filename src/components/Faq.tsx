"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReveal } from "@/lib/useReveal";

const FAQS = [
  {
    q: "What kind of engineering experience do you have?",
    a: "Two internships — WiredLeap (public-safety OSINT platforms) and TBP Labs (marketing/automation platforms) — plus three shipped side-projects spanning RAG systems, real-time dashboards, and multi-agent AI tools. Check the Projects section above, and my GitHub for the code.",
  },
  {
    q: "What do you need from me to scope a project?",
    a: "A clear picture of the problem and any existing API docs, designs, or data schemas you have. The more concrete the requirements, the faster I can turn around a working version.",
  },
  {
    q: "How fast can you ramp up on a new codebase?",
    a: "Fast — I've onboarded onto unfamiliar codebases at both internships within days, not weeks, and led a 10,000+ line TypeScript migration soon after joining TBP Labs.",
  },
  {
    q: "How do you like to communicate on a team?",
    a: "Async-first with a short daily sync — I'd rather over-communicate progress in writing than sit in status meetings.",
  },
  {
    q: "Are you looking for full-time, contract, or internship roles?",
    a: "Primarily full-time, but I'm open to contract or internship-to-hire arrangements if the project is a strong fit.",
  },
  {
    q: "Do you take feedback and iterate quickly?",
    a: "Yes — my whole approach is ship-fast-then-refine. Send specific feedback and I'll turn it around quickly.",
  },
  {
    q: "Can I see your code?",
    a: "Yes — most of my projects are public on GitHub (github.com/anishjha12309), including CodeContext, Reflect, and Vibe Analyzer.",
  },
  {
    q: "Do you only work on AI projects, or plain full-stack work too?",
    a: "Both — I split my time roughly evenly between AI/RAG systems and conventional full-stack work like dashboards, APIs, and marketing platforms.",
  },
  {
    q: "How can I get in touch?",
    a: "Email anish77jha@gmail.com or message me on LinkedIn (linkedin.com/in/anishkjha) — I'm available for work now.",
  },
];

export default function Faq() {
  const ref = useReveal<HTMLElement>();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" ref={ref} className="relative py-20 md:py-40">
      <div className="shell grid grid-cols-1 gap-10 md:gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Accordion */}
        <div className="order-2 lg:order-1">
          {FAQS.map((f, idx) => {
            const isOpen = open === idx;
            return (
              <div key={idx} className="reveal border-t border-hairline">
                <button
                  onClick={() => setOpen(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 py-6 text-left md:gap-5"
                >
                  <span
                    className={`min-w-0 flex-1 text-[16px] tracking-tightest transition-colors md:text-[20px] ${
                      isOpen ? "text-bright" : "text-ink/85"
                    }`}
                  >
                    {f.q}
                  </span>
                  <span
                    aria-hidden
                    className={`shrink-0 text-[22px] text-ink/60 transition-transform duration-300 ${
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
                      <p className="max-w-2xl pb-7 text-[15px] leading-[1.6] text-ink/65 md:text-[16px]">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <div className="border-t border-hairline" />
        </div>

        {/* Heading + contact */}
        <div className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow reveal mb-6">
              <span className="text-accent">✦</span> My Answers
            </p>
            <h2
              className="reveal leading-[1.0] tracking-tightest text-ink"
              style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)" }}
            >
              <span className="font-serif italic text-bright">Frequently</span>
              <br />
              <span className="font-light">Asked Questions</span>
            </h2>
            <div className="reveal mt-10 max-w-sm">
              <p className="text-[15px] leading-[1.55] text-ink/70">
                I&apos;ve answered common questions here. For anything else,
                reach out directly — I&apos;m happy to help.
              </p>
              <a
                href="mailto:anish77jha@gmail.com"
                className="group mt-5 flex items-center justify-between border-t border-hairline pt-4 font-serif text-[18px] italic text-bright"
              >
                Contact Me
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
