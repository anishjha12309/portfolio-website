"use client";

import { useEffect, useState } from "react";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/anishjha12309" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/anishkjha/" },
  { label: "Email", href: "mailto:anish77jha@gmail.com" },
];

export default function TopBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled
          ? "bg-canvas/70 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="shell flex items-center justify-between py-5 text-[14px] tracking-eyebrow">
        {/* Socials — top-left */}
        <nav aria-label="Social links" className="flex items-center gap-6">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="link-underline text-ink/85 hover:text-bright"
            >
              {s.label}
            </a>
          ))}
        </nav>

        {/* Utility links — top-right */}
        <div className="flex items-center gap-6">
          <a
            href="/AnishResume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline hidden text-ink/85 hover:text-bright sm:inline"
          >
            Resume
          </a>
          <a
            href="mailto:anish77jha@gmail.com"
            className="rounded-[4px] border border-hairline px-4 py-1.5 text-ink transition-colors duration-300 hover:bg-bright hover:text-black"
          >
            Contact
          </a>
        </div>
      </div>
    </header>
  );
}
