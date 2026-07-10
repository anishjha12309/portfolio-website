"use client";

import AtmosphereBackdrop from "./AtmosphereBackdrop";
import { useReveal } from "@/lib/useReveal";

const STATS = [
  { value: "10k+", caption: "lines migrated to TypeScript", circled: true },
  { value: "24%", caption: "JS bundle size reduction", circled: false },
  { value: "95+", caption: "Lighthouse performance score", circled: true },
  { value: "8.5", caption: "CGPA, B.Tech CSE (2026)", circled: false },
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
      className="relative overflow-hidden py-28 md:py-40"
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
        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.value} className="reveal relative">
              {s.circled && (
                <span
                  aria-hidden
                  className="absolute -left-4 -top-8 h-32 w-32 rounded-full border border-hairline"
                />
              )}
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
        <div className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-3">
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
        <div className="reveal mt-12 flex flex-wrap items-center gap-4 text-[14px] tracking-eyebrow text-ink/70">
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
