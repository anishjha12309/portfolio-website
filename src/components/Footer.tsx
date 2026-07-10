"use client";

import AtmosphereBackdrop from "./AtmosphereBackdrop";
import { useReveal } from "@/lib/useReveal";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/anishjha12309" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/anishkjha/" },
  { label: "Email", href: "mailto:anish77jha@gmail.com" },
];
const NAV = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Stats", href: "#stats" },
  { label: "Contact", href: "mailto:anish77jha@gmail.com" },
];

export default function Footer() {
  const ref = useReveal<HTMLElement>();

  return (
    <footer
      id="contact"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <AtmosphereBackdrop variant="ocean" overlay="default" />

      {/* Repeated nav + socials */}
      <div className="shell relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-hairline py-6 text-[14px] tracking-eyebrow">
        <nav aria-label="Social links" className="flex gap-6">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="link-underline text-ink/85"
            >
              {s.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Section navigation" className="hidden gap-6 md:flex">
          {NAV.map((n) => (
            <a key={n.label} href={n.href} className="link-underline text-ink/75">
              {n.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Center CTA */}
      <div className="relative z-10 flex flex-1 items-center">
        <div className="shell w-full">
          <div className="mx-auto max-w-4xl text-center">
            {/* Eyebrow fragment — always on its own line above the heading */}
            <p className="reveal mb-5 text-[15px] tracking-eyebrow text-ink/70">
              Full-Stack Engineering,
            </p>

            <h2
              className="reveal font-light leading-[1.05] tracking-tightest text-ink"
              style={{ fontSize: "clamp(2.6rem, 6.5vw, 5.5rem)" }}
            >
              Let&apos;s build{" "}
              <span className="font-serif italic text-bright">something</span>{" "}
              real
            </h2>

            {/* Orbiting fragment — offset below-right, clear of the heading */}
            <p className="reveal mt-5 font-serif text-[15px] italic text-bright md:pr-2 md:text-right">
              That ships.
            </p>

            <a
              href="mailto:anish77jha@gmail.com"
              className="group mx-auto mt-10 flex max-w-xl items-center justify-between border-b border-hairline pb-3 font-serif text-[20px] italic text-bright"
            >
              Contact
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="shell relative z-10 pb-14 md:pb-16">
        <div className="flex flex-col gap-6 border-t border-hairline pt-6 md:flex-row md:items-end md:justify-between">
          <div>
            <a
              href="mailto:anish77jha@gmail.com"
              className="link-underline text-[16px] text-ink"
            >
              anish77jha@gmail.com
            </a>
            <p className="mt-2 text-[13px] tracking-eyebrow text-ink/55">
              Available for work — Faridabad, Haryana, India
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <a
              href="/AnishResume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between gap-10 border-b border-hairline pb-2 font-serif text-[18px] italic text-bright md:w-64"
            >
              Resume
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </a>
            <p className="text-[13px] tracking-eyebrow text-ink/55">
              © 2026 Anish Kumar Jha. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
