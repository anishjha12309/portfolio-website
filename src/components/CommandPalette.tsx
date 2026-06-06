"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { navLinks, profile } from "@/lib/data";

type Cmd = {
  id: string;
  label: string;
  hint: string;
  group: "Navigate" | "Actions" | "Links";
  keywords?: string;
  run: () => void | Promise<void>;
  keepOpen?: boolean;
};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setTheme, resolvedTheme } = useTheme();

  const scrollTo = useCallback((href: string) => {
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const commands = useMemo<Cmd[]>(() => {
    const nav: Cmd[] = navLinks.map((l) => ({
      id: `nav-${l.href}`,
      label: `Go to ${l.label}`,
      hint: l.index,
      group: "Navigate",
      keywords: l.label,
      run: () => scrollTo(l.href),
    }));

    const actions: Cmd[] = [
      {
        id: "top",
        label: "Back to top",
        hint: "↑",
        group: "Navigate",
        keywords: "home hero start",
        run: () => window.scrollTo({ top: 0, behavior: "smooth" }),
      },
      {
        id: "theme",
        label: `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`,
        hint: "theme",
        group: "Actions",
        keywords: "dark light color toggle appearance",
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "copy",
        label: "Copy email address",
        hint: "clipboard",
        group: "Actions",
        keywords: "email mail contact copy",
        keepOpen: true,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setStatus(`Copied ${profile.email} ✓`);
          } catch {
            setStatus("Couldn't copy — long-press to select");
          }
        },
      },
      {
        id: "resume",
        label: "Download résumé (PDF)",
        hint: "file",
        group: "Actions",
        keywords: "cv resume pdf download",
        run: () => window.open(profile.resumeUrl, "_blank"),
      },
    ];

    const links: Cmd[] = [
      {
        id: "mail",
        label: "Send an email",
        hint: "mailto",
        group: "Links",
        keywords: "contact hire reach",
        run: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      {
        id: "gh",
        label: "Open GitHub",
        hint: "↗",
        group: "Links",
        keywords: "code repo source",
        run: () => window.open(profile.socials.github, "_blank"),
      },
      {
        id: "li",
        label: "Open LinkedIn",
        hint: "↗",
        group: "Links",
        keywords: "linkedin social network",
        run: () => window.open(profile.socials.linkedin, "_blank"),
      },
    ];

    return [...nav, ...actions, ...links];
  }, [resolvedTheme, scrollTo, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.keywords ?? ""} ${c.group}`.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => setActive(0), [query]);

  // global hotkey + custom open event (from the navbar button)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onToggle = () => setOpen((o) => !o);
    window.addEventListener("keydown", onKey);
    window.addEventListener("toggle-command-palette", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("toggle-command-palette", onToggle);
    };
  }, []);

  // reset + focus on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setStatus(null);
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open]);

  const runCommand = useCallback((cmd: Cmd) => {
    void cmd.run();
    if (!cmd.keepOpen) setOpen(false);
  }, []);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % Math.max(filtered.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filtered[active];
      if (cmd) runCommand(cmd);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-start justify-center px-4 pt-[12vh] sm:pt-[18vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-bg/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/20"
            onKeyDown={onListKey}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span className="font-mono text-xs text-accent">›</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search…"
                className="w-full bg-transparent py-4 font-mono text-sm text-fg outline-none placeholder:text-faint"
                aria-label="Command palette search"
              />
              <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint sm:block">
                ESC
              </kbd>
            </div>

            <ul className="max-h-[46vh] overflow-y-auto p-2">
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-center font-mono text-xs text-faint">
                  No matching commands.
                </li>
              )}
              {filtered.map((cmd, i) => (
                <li key={cmd.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => runCommand(cmd)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      i === active ? "bg-fg/[0.06]" : "bg-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          i === active ? "bg-accent" : "bg-faint/50"
                        }`}
                      />
                      <span className="text-sm text-fg">{cmd.label}</span>
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                      {cmd.hint}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[10px] text-faint">
              <span>
                {status ?? (
                  <>
                    <kbd className="text-fg/70">↑↓</kbd> navigate ·{" "}
                    <kbd className="text-fg/70">↵</kbd> select
                  </>
                )}
              </span>
              <span>{profile.name}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
