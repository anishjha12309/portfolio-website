"use client";

import { Clock } from "@/components/Clock";
import { profile } from "@/lib/data";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="container-px flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-sm text-fg">{profile.name}</p>
          <p className="font-mono text-xs text-faint">
            {"// designed & built with Next.js + Framer Motion"}
          </p>
        </div>

        <div className="flex flex-col gap-2 font-mono text-xs text-faint sm:items-end">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new Event("toggle-command-palette"))
            }
            data-cursor="hover"
            className="text-muted transition-colors hover:text-fg"
          >
            Press{" "}
            <kbd className="rounded border border-line px-1 text-fg">⌘K</kbd> to
            navigate
          </button>
          <div className="flex items-center gap-3">
            <Clock />
            <span className="text-line">·</span>
            <span>© {year}</span>
            <span className="text-line">·</span>
            <a href="#top" data-cursor="hover" className="hover:text-fg">
              back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
