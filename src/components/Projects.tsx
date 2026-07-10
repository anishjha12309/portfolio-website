"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";

type Project = {
  name: string;
  wordmark: string;
  date: string;
  blurb: string;
  tags: string[];
  href: string;
  theme: { from: string; to: string; accent: string };
  headline: string;
  shot: string;
};

const PROJECTS: Project[] = [
  {
    name: "CodeContext",
    wordmark: "CODECONTEXT",
    date: "Dec 2025",
    blurb:
      "RAG-based code intelligence engine for talking to repositories, with multi-provider LLM routing and credit-based billing.",
    tags: ["RAG", "Next.js", "Full-Stack"],
    href: "https://code-context.vercel.app/",
    theme: { from: "#0b2a3a", to: "#04121a", accent: "#0099FF" },
    headline: "Talk to any repository",
    shot: "/images/projects/codecontext.png",
  },
  {
    name: "Reflect",
    wordmark: "REFLECT",
    date: "May 2026",
    blurb:
      "A research tool that splits a question into sub-questions, runs parallel search agents, and returns a cited report with live streaming progress.",
    tags: ["Multi-Agent", "FastAPI", "AI"],
    href: "https://reflect-rust.vercel.app/",
    theme: { from: "#241a3a", to: "#0d0820", accent: "#7c6cff" },
    headline: "Parallel research agents",
    shot: "/images/projects/reflect.png",
  },
  {
    name: "Vibe Analyzer",
    wordmark: "VIBE ANALYZER",
    date: "Nov 2025",
    blurb:
      "Mood-classifies YouTube videos and matches them to Spotify tracks using in-browser sentiment analysis.",
    tags: ["Sentiment", "React", "APIs"],
    href: "https://vibe-analyzer-vert.vercel.app/",
    theme: { from: "#123329", to: "#04140f", accent: "#1DB954" },
    headline: "Match mood to music",
    shot: "/images/projects/vibe-analyzer.png",
  },
];

export default function Projects() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const p = PROJECTS[i];

  const go = (next: number) => {
    setDir(next > i || (i === PROJECTS.length - 1 && next === 0) ? 1 : -1);
    setI((next + PROJECTS.length) % PROJECTS.length);
  };

  return (
    <section
      id="projects"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-canvas py-16 md:py-24"
    >
      {/* Giant background wordmark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="popLayout" custom={dir}>
          <motion.span
            key={p.wordmark}
            custom={dir}
            initial={{ x: dir * 120, opacity: 0 }}
            animate={{ x: 0, opacity: 0.14 }}
            exit={{ x: dir * -120, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="whitespace-nowrap font-serif italic text-bright"
            style={{ fontSize: "clamp(5rem, 18vw, 16rem)", lineHeight: 1 }}
          >
            {p.wordmark}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Header row */}
      <div className="shell relative z-10 mb-auto flex items-center justify-between pt-6">
        <p className="eyebrow">
          <span className="text-accent">✦</span> Selected Work
        </p>
        <p className="text-[14px] tracking-eyebrow text-ink/60">
          {String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
        </p>
      </div>

      {/* Centered card */}
      <div className="shell relative z-10 flex flex-1 items-center justify-center">
        <div className="w-full max-w-3xl">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={p.name}
              custom={dir}
              initial={{ y: 40, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -30, opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${p.name} — ${p.blurb}`}
                className="group block"
              >
                <BrowserMockup project={p} />
              </a>

              {/* Card footer: name left / tags right */}
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-[22px] tracking-tightest text-bright md:text-[26px]">
                    {p.name}
                  </h3>
                  <p className="mt-1 max-w-md text-[14px] leading-[1.5] text-ink/55">
                    <span className="font-serif italic">{p.date}</span> —{" "}
                    {p.blurb}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="shell relative z-10 mt-auto flex items-center justify-center gap-4 pb-2 pt-10 md:pt-8 lg:pt-0">
        <button
          onClick={() => go(i - 1)}
          aria-label="Previous project"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-bright hover:text-bright"
        >
          ←
        </button>
        <button
          onClick={() => go(i + 1)}
          aria-label="Next project"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-bright hover:text-bright"
        >
          →
        </button>
      </div>
    </section>
  );
}

/**
 * CSS-drawn browser chrome framing a real product screenshot of the project.
 */
function BrowserMockup({ project }: { project: Project }) {
  const { theme } = project;
  return (
    <div className="overflow-hidden rounded-[8px] border border-white/10 bg-black/40 shadow-2xl backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-1">
      {/* Chrome bar */}
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-white/25" />
        <span className="h-3 w-3 rounded-full bg-white/20" />
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="ml-4 flex-1 truncate rounded-[4px] bg-black/30 px-3 py-1 text-[12px] text-ink/50">
          {project.name.toLowerCase().replace(/\s+/g, "")}.app
        </span>
        <span className="text-ink/40" aria-hidden>
          ↗
        </span>
      </div>

      {/* Real product screenshot (1440×900) — top-aligned, cover-cropped */}
      <div
        className="relative aspect-[16/10] w-full"
        style={{
          background: `radial-gradient(120% 90% at 20% 0%, ${theme.from} 0%, ${theme.to} 70%)`,
        }}
      >
        <Image
          src={project.shot}
          alt={`${project.name} — ${project.headline}`}
          fill
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}
