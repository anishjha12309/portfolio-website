"use client";

import Image from "next/image";
import { useReveal } from "@/lib/useReveal";

const PRINCIPLES = [
  {
    lead: "Own the Full",
    accent: "Pipeline",
    body: "I don't just write endpoints or components — I own the whole path data takes, from ingestion and retrieval to the pixel it renders in. That end-to-end view is what catches the bugs a narrower role would miss.",
  },
  {
    lead: "Performance Is a",
    accent: "Feature",
    body: "Sub-1.2s load times, a 24% bundle-size cut, a 1.1s drop in Time to Interactive — these aren't afterthoughts, they're deliverables. Every product I ship gets measured, not just shipped.",
  },
  {
    lead: "AI With",
    accent: "Guardrails",
    body: "Multi-provider failover, quota tracking, rate-limit-aware retries — I treat LLMs as unreliable infrastructure, not magic. Real systems need a fallback plan for when a provider hits its limit.",
  },
  {
    lead: "Ship, Then",
    accent: "Iterate",
    body: "I'd rather have a working version in front of real users this week than a perfect one next quarter. Momentum compounds — each shipped project taught me something the next one needed.",
  },
];

export default function Principles() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="principles" ref={ref} className="relative py-16 sm:py-24 md:py-40">
      <div className="shell grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Heading + visual */}
        <div>
          <p className="eyebrow reveal mb-8">
            <span className="text-accent">✦</span> My Principles
          </p>
          <h2
            className="reveal font-light leading-[1.0] tracking-tightest text-ink"
            style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)" }}
          >
            My Engineering
            <br />
            <span className="font-serif italic text-bright">Compass</span>
          </h2>

          <div className="reveal relative mt-12 hidden aspect-[4/3] overflow-hidden rounded-[8px] border border-hairline lg:block">
            <Image
              src="/images/img-14.png"
              alt="Painterly scene of navigators studying a map — a metaphor for engineering direction."
              fill
              sizes="(max-width: 1024px) 0vw, 40vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(5,5,7,0.15) 0%, rgba(5,5,7,0.55) 100%)",
              }}
            />
          </div>
        </div>

        {/* Principle rows */}
        <div className="flex flex-col">
          {PRINCIPLES.map((p) => (
            <div
              key={p.accent}
              className="reveal border-t border-hairline py-8 first:border-t-0 md:py-9"
            >
              <h3
                className="leading-[1.05] tracking-tightest text-ink"
                style={{ fontSize: "clamp(1.5rem, 2.8vw, 2.1rem)" }}
              >
                {p.lead}{" "}
                <span className="font-serif italic text-bright">{p.accent}</span>
              </h3>
              <p className="mt-3 max-w-xl text-[16px] leading-[1.55] text-ink/65">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
