"use client";

import AtmosphereBackdrop from "./AtmosphereBackdrop";
import { useReveal } from "@/lib/useReveal";

const CHECKLIST = [
  "End-to-end product ownership",
  "RAG & LLM pipeline design",
  "Real-time dashboard engineering",
  "Next.js & React Native builds",
  "API & microservice architecture",
  "PostgreSQL & pgvector modeling",
  "Performance optimization & profiling",
  "Large-scale TypeScript migrations",
  "Docker-based deployment setups",
  "Auth & billing integration",
  "Cross-team collaboration",
  "Documentation & clean handover",
  "Fast iteration cycles",
  "Remote-first, async-friendly communication",
];

export default function Availability() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="availability" ref={ref} className="relative py-14 sm:py-20 md:py-32">
      <div className="shell grid grid-cols-1 gap-8 md:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Heading */}
        <div>
          <p className="eyebrow reveal mb-8">
            <span className="text-accent">✦</span> No Fixed Hours
          </p>
          <h2
            className="reveal font-light leading-[1.02] tracking-tightest text-ink"
            style={{ fontSize: "clamp(2.2rem, 4.6vw, 3.6rem)" }}
          >
            Full-Time Ready,{" "}
            <span className="font-serif italic text-bright">Immediately</span>{" "}
            Available
          </h2>
        </div>

        {/* Proposal card */}
        <div className="reveal relative overflow-hidden rounded-[8px] border border-hairline p-6 sm:p-8 md:p-10">
          <AtmosphereBackdrop variant="storm" overlay="heavy" />
          <div className="relative z-10">
            <h3 className="font-serif text-[26px] italic text-bright md:text-[30px]">
              What Working With Me Looks Like
            </h3>
            <p className="mt-4 max-w-xl text-[16px] leading-[1.55] text-ink/75">
              I plug in fast — clear priorities, direct communication, and a bias
              toward shipping over discussing. Here&apos;s what that looks like in
              practice.
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {CHECKLIST.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[15px] leading-snug text-ink/85"
                >
                  <span className="mt-0.5 text-accent" aria-hidden>
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-8 border-t border-hairline pt-6 text-[15px] leading-[1.55] text-ink/70">
              Open to full-time, contract, and internship-to-hire roles —
              available immediately, remote or based in Faridabad, India.
            </p>

            <a
              href="mailto:anish77jha@gmail.com"
              className="group mt-6 flex items-center justify-between border-t border-hairline pt-5 font-serif text-[18px] italic text-bright"
            >
              Contact Me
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
