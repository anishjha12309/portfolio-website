"use client";

import Image from "next/image";
import { useReveal } from "@/lib/useReveal";

const SKILLS = [
  {
    n: "(01)",
    lead: "Frontend",
    rest: " & Mobile",
    body: "Crafting fast, animation-rich interfaces in React, Next.js, and React Native that feel native on every device.",
  },
  {
    n: "(02)",
    lead: "Backend",
    rest: " & APIs",
    body: "Building real-time services and APIs with Node.js, FastAPI, tRPC, and Socket.IO that stay reliable under load.",
  },
  {
    n: "(03)",
    lead: "AI",
    rest: " Engineering",
    body: "Designing RAG pipelines and multi-provider LLM systems with LangGraph, Gemini, and Claude for real product use cases.",
  },
  {
    n: "(04)",
    lead: "Data",
    rest: " & Infrastructure",
    body: "Architecting PostgreSQL, pgvector, and Docker-based infrastructure that scales cleanly from prototype to production.",
  },
];

export default function Skills() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="skills" ref={ref} className="relative py-24 md:py-32">
      <div className="shell">
        {/* Intro */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <p className="eyebrow reveal mb-8">
              <span className="text-accent">✦</span> My Skills
            </p>
            <h2
              className="reveal font-light leading-[1.02] tracking-tightest text-ink"
              style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)" }}
            >
              Built With Care, Engineered
              <br />
              For{" "}
              <span className="font-serif italic text-bright">Scale</span>
            </h2>
          </div>
          <div className="flex flex-col items-start justify-end gap-8">
            <p className="reveal max-w-md text-[17px] leading-[1.5] text-ink/70">
              Below is what I reach for daily — the languages, frameworks, and
              infrastructure behind the products I ship.
            </p>
            <div className="reveal relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-hairline">
              <Image
                src="/images/img-32.png"
                alt="Painterly image of a translucent laptop framing an ocean cove — craft meeting the web."
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(5,5,7,0.1) 0%, rgba(5,5,7,0.45) 100%)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Numbered rows */}
        <div className="mt-16 md:mt-24">
          {SKILLS.map((s) => (
            <a
              key={s.n}
              href="#projects"
              className="reveal group grid grid-cols-[auto_1fr_auto] items-start gap-x-6 border-t border-hairline py-8 md:py-10"
            >
              <span className="mt-2 font-serif text-[15px] italic text-ink/50 transition-colors duration-300 group-hover:text-bright">
                {s.n}
              </span>
              <div>
                <h3
                  className="leading-none text-dim transition-colors duration-300 group-hover:text-bright"
                  style={{ fontSize: "clamp(1.8rem, 3.6vw, 2.8rem)" }}
                >
                  <span className="font-serif italic">{s.lead}</span>
                  <span className="font-light">{s.rest}</span>
                </h3>
                <p className="mt-4 max-w-xl text-[15px] leading-[1.5] text-ink/40 transition-colors duration-300 group-hover:text-ink/80">
                  {s.body}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="mt-2 text-ink/40 transition-all duration-300 group-hover:translate-x-1 group-hover:text-bright"
              >
                ↗
              </span>
            </a>
          ))}
          <div className="border-t border-hairline" />
        </div>
      </div>
    </section>
  );
}
