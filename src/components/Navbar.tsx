"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, profile } from "@/lib/data";
import { ThemeToggle } from "./ThemeToggle";

const centerLinks = navLinks.filter(
  (l) => l.href !== "#contact" && l.href !== "#github",
);

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-[80] flex justify-center px-3 sm:top-5">
        <motion.nav
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`flex h-14 w-full max-w-3xl items-center justify-between gap-2 rounded-full border py-2 pl-5 pr-2 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ${
            scrolled
              ? "border-line bg-surface/70 shadow-lg shadow-black/[0.06]"
              : "border-line/70 bg-surface/45 shadow-md shadow-black/[0.03]"
          }`}
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgb(var(--fg) / 0.04), rgb(var(--fg) / 0))",
          }}
        >
          {/* mark — ⌘K key that opens the command palette for navigation */}
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new Event("toggle-command-palette"))
            }
            data-cursor="hover"
            aria-label="Open command palette to navigate"
            title="Navigate — ⌘K / Ctrl+K"
            className="flex h-8 shrink-0 items-center justify-center gap-0.5 rounded-md bg-accent/10 px-2 font-mono text-xs font-normal text-accent transition-colors hover:bg-accent/20"
          >
            <span className="text-sm font-normal leading-none">⌘</span>
            <span className="font-normal leading-none">K</span>
          </button>

          {/* desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {centerLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  data-cursor="hover"
                  className={`relative rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active === l.href ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {active === l.href && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-full bg-fg/[0.07]"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                    />
                  )}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          {/* right cluster */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href="#contact"
              data-cursor="hover"
              className="group hidden items-center gap-1.5 rounded-full bg-fg px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-bg transition-transform hover:-translate-y-0.5 sm:flex"
            >
              Get in touch
              <span className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </a>
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-full text-fg md:hidden"
            >
              <span className="flex flex-col gap-[3px]">
                <span className="h-px w-4 bg-current" />
                <span className="h-px w-4 bg-current" />
              </span>
            </button>
          </div>
        </motion.nav>
      </header>

      {/* mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[110] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-bg/95 backdrop-blur-md" />
            <div className="relative flex h-full flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-sm text-accent">
                  <LogoGlyph /> menu
                </span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line text-fg"
                >
                  ✕
                </button>
              </div>
              <ul className="mt-16 flex flex-col gap-2">
                {navLinks.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i + 0.05 }}
                  >
                    <a
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline gap-4 border-b border-line py-4"
                    >
                      <span className="font-mono text-xs text-faint">
                        {l.index}
                      </span>
                      <span className="font-display text-3xl font-medium tracking-tight text-fg">
                        {l.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto font-mono text-xs text-muted">
                {profile.email}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function LogoGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 8.5c3-2.2 5-2.2 8 0s5 2.2 8 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M4 15.5c3-2.2 5-2.2 8 0s5 2.2 8 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
