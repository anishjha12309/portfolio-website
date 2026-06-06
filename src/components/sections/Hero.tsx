"use client";

import { motion, type Variants } from "framer-motion";
import { profile } from "@/lib/data";
import { Terminal } from "@/components/Terminal";
import { Clock } from "@/components/Clock";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const lineUp: Variants = {
  hidden: { y: "115%" },
  show: {
    y: 0,
    transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-svh items-center overflow-hidden pt-28 pb-16 sm:pt-32"
    >
      <div className="pointer-events-none absolute inset-0 grid-bg" aria-hidden />

      <div className="container-px relative grid w-full items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        {/* left */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div
            variants={fadeUp}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/60 px-3.5 py-1.5 font-mono text-xs text-muted"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {profile.availability}
          </motion.div>

          <h1 className="font-display text-fluid-hero font-semibold leading-[0.92] tracking-tightest text-fg">
            {["Anish", "Kumar Jha"].map((line) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span variants={lineUp} className="block">
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-pretty text-base text-muted sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#work"
              data-cursor="hover"
              className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
            >
              View selected work
              <span className="transition-transform group-hover:translate-x-1">
                ↓
              </span>
            </a>
            <a
              href="#contact"
              data-cursor="hover"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium text-fg transition-colors hover:border-fg/40"
            >
              Get in touch
            </a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-faint"
          >
            <span>{profile.location}</span>
            <span className="hidden sm:inline text-line">·</span>
            <Clock />
          </motion.div>
        </motion.div>

        {/* right — terminal */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <Terminal />
        </motion.div>
      </div>

    </section>
  );
}
