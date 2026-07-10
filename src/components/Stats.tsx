"use client";

import AtmosphereBackdrop from "./AtmosphereBackdrop";
import { useReveal } from "@/lib/useReveal";

const STATS = [
  { value: "10k+", caption: "lines migrated to TypeScript" },
  { value: "24%", caption: "JS bundle size reduction" },
  { value: "95+", caption: "Lighthouse performance score" },
  { value: "8.5", caption: "CGPA, B.Tech CSE (2026)" },
];

const PARAGRAPHS = [
  "Across two internships and three shipped side-projects, I've worked on OSINT surveillance tooling, public-safety dashboards, marketing platforms, and AI research products — different industries, same habit of measuring what I ship.",
  "I gravitate toward the intersection of AI and real-time systems: pipelines that process live data, dashboards that render it instantly, and interfaces that stay fast under real load.",
  "I'm still growing — every internship and every side project has raised the bar on what “done” means to me.",
];

export default function Stats() {
  const ref = useReveal<HTMLElement>();

  return (
    <section
      id="stats"
      ref={ref}
      className="relative overflow-hidden py-20 md:py-40"
    >
      <AtmosphereBackdrop variant="stone" overlay="heavy" />

      <div className="shell relative z-10">
        <p className="eyebrow reveal mb-8">
          <span className="text-accent">✦</span> My Results
        </p>
        <h2
          className="reveal max-w-3xl font-light leading-[1.02] tracking-tightest text-ink"
          style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)" }}
        >
          The Numbers Behind the{" "}
          <span className="font-serif italic text-bright">Work</span>
        </h2>

        {/* Stat tiles */}
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:mt-16 md:grid-cols-4 md:gap-y-14">
          {STATS.map((s) => (
            <div key={s.value} className="reveal relative">
              <p
                className="relative font-light leading-none tracking-hero text-bright"
                style={{ fontSize: "clamp(3rem, 6vw, 5rem)" }}
              >
                {s.value}
              </p>
              <p className="relative mt-3 max-w-[14ch] text-[14px] leading-snug text-ink/65">
                {s.caption}
              </p>
            </div>
          ))}
        </div>

        {/* Body paragraphs */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:mt-20 md:grid-cols-3">
          {PARAGRAPHS.map((p, i) => (
            <p
              key={i}
              className="reveal text-[15px] leading-[1.6] text-ink/70"
            >
              {p}
            </p>
          ))}
        </div>

        {/* Category tags */}
        <div className="reveal mt-10 flex flex-wrap items-center gap-4 text-[14px] tracking-eyebrow text-ink/70 md:mt-12">
          <span className="rounded-[4px] border border-hairline px-4 py-1.5">
            Public Safety Tech
          </span>
          <span className="rounded-[4px] border border-hairline px-4 py-1.5">
            AI Products
          </span>
        </div>
      </div>
    </section>
  );
}
