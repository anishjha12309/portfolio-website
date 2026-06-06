"use client";

import { motion } from "framer-motion";
import { Reveal } from "@/components/Reveal";
import { profile } from "@/lib/data";

export function Contact() {
  return (
    <section
      id="contact"
      className="container-px scroll-mt-24 py-24 sm:py-32"
    >
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface/40 px-6 py-16 sm:px-12 sm:py-24">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" aria-hidden />

        <div className="relative mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="mb-6 font-mono text-xs text-accent">
              <span className="text-faint">{"// "}</span>06 — contact
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h2 className="font-display text-fluid-section font-semibold tracking-tightest text-fg text-balance">
              Let&apos;s build something
              <br className="hidden sm:block" /> worth shipping.
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-md text-pretty text-muted">
              Open to full-time and internship roles, freelance builds, and
              good conversations about the stack.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <motion.a
              href={`mailto:${profile.email}`}
              data-cursor="hover"
              whileHover={{ scale: 1.01 }}
              className="link-underline mt-10 inline-block font-display text-2xl font-medium tracking-tight text-fg sm:text-4xl"
            >
              {profile.email}
            </motion.a>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-fg/40 hover:text-fg"
              >
                GitHub ↗
              </a>
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-fg/40 hover:text-fg"
              >
                LinkedIn ↗
              </a>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-fg/40 hover:text-fg"
              >
                Résumé ↓
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
