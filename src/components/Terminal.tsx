"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { experience, profile, projects, skills } from "@/lib/data";

type Tone = "muted" | "accent" | "fg";
type OutLine = { text: string; tone?: Tone };
type Entry = { input: string; lines: OutLine[] };
type BootLine = { cmd: string; out: string; accent?: boolean };

const BOOT: BootLine[] = [
  { cmd: "whoami", out: "Anish Kumar Jha — Full-Stack Engineer" },
  { cmd: "cat stack.txt", out: "TypeScript · Next.js · Node · PostgreSQL · AI" },
  {
    cmd: "./status --now",
    out: "● Available for work · Faridabad, IN",
    accent: true,
  },
];

const toneClass: Record<Tone, string> = {
  muted: "text-muted",
  accent: "text-accent",
  fg: "text-fg",
};

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

export function Terminal() {
  const { setTheme, resolvedTheme } = useTheme();

  // boot sequence
  const [boot, setBoot] = useState<BootLine[]>([]);
  const [curCmd, setCurCmd] = useState("");
  const [curOut, setCurOut] = useState<BootLine | null>(null);
  const [booted, setBooted] = useState(false);

  // interactive
  const [history, setHistory] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [histPos, setHistPos] = useState<number | null>(null);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // run the boot animation once
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setBoot(BOOT);
      setBooted(true);
      return;
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) =>
      new Promise<void>((res) => {
        const t = setTimeout(res, ms);
        timers.push(t);
      });

    (async () => {
      await wait(450);
      for (const line of BOOT) {
        if (cancelled) return;
        setCurCmd("");
        setCurOut(null);
        for (let c = 1; c <= line.cmd.length; c++) {
          if (cancelled) return;
          setCurCmd(line.cmd.slice(0, c));
          await wait(36 + Math.random() * 46);
        }
        await wait(240);
        if (cancelled) return;
        setCurOut(line);
        await wait(520);
        if (cancelled) return;
        setBoot((b) => [...b, line]);
        setCurCmd("");
        setCurOut(null);
      }
      if (!cancelled) setBooted(true);
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  // keep the terminal scrolled to its latest line — interactive only, so the
  // boot typewriter is never interrupted by a scroll on every character
  useEffect(() => {
    if (!booted) return;
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history, booted]);

  // focus the prompt once boot finishes — preventScroll stops the page from
  // jumping down to the terminal the moment it becomes interactive
  useEffect(() => {
    if (booted) inputRef.current?.focus({ preventScroll: true });
  }, [booted]);

  const handle = useCallback(
    (raw: string): OutLine[] | "CLEAR" => {
      const parts = raw.trim().split(/\s+/);
      const cmd = (parts[0] || "").toLowerCase();
      const rest = parts.slice(1);
      const arg = rest.join(" ").toLowerCase();

      switch (cmd) {
        case "":
          return [];
        case "help":
          return [
            { text: "Available commands:", tone: "fg" },
            { text: "  help          this message" },
            { text: "  whoami        a quick intro" },
            { text: "  ls            list projects" },
            { text: "  open <proj>   live demo (codecontext · vibe-analyzer)" },
            { text: "  cat <file>    about · stack · experience" },
            { text: "  theme [x]     dark · light (toggles if blank)" },
            { text: "  email         copy my email" },
            { text: "  resume        open my résumé" },
            { text: "  social        github · linkedin" },
            { text: "  sudo hire-me  ;)" },
            { text: "  clear         clear the screen" },
          ];
        case "whoami":
          return [
            { text: `${profile.name} — ${profile.role}`, tone: "fg" },
            { text: profile.location, tone: "muted" },
          ];
        case "ls":
          return [
            ...projects.map((p) => ({
              text: `${slug(p.name)}/   ${p.highlight}`,
              tone: "muted" as Tone,
            })),
            { text: "try: open codecontext", tone: "accent" as Tone },
          ];
        case "open": {
          if (!arg)
            return [
              {
                text: `open: which one? ${projects
                  .map((p) => slug(p.name))
                  .join(" · ")}`,
                tone: "muted",
              },
            ];
          const target = projects.find(
            (p) =>
              slug(p.name).includes(arg) ||
              arg.includes(slug(p.name)) ||
              p.name.toLowerCase().includes(arg)
          );
          if (target) {
            window.open(target.url, "_blank");
            return [{ text: `→ opening ${target.name} ↗`, tone: "accent" }];
          }
          return [{ text: `open: no project '${arg}'`, tone: "muted" }];
        }
        case "cat": {
          if (arg.startsWith("about"))
            return [{ text: profile.tagline, tone: "muted" }];
          if (arg.startsWith("stack"))
            return skills.map((g) => ({
              text: `${g.label}: ${g.items.join(", ")}`,
              tone: "muted" as Tone,
            }));
          if (arg.startsWith("exp"))
            return experience.map((e) => ({
              text: `${e.period}  ${e.company} — ${e.role}`,
              tone: "muted" as Tone,
            }));
          return [
            {
              text: `cat: ${arg || "?"}: try about · stack · experience`,
              tone: "muted",
            },
          ];
        }
        case "theme": {
          const target =
            arg === "dark" || arg === "light"
              ? arg
              : resolvedTheme === "dark"
                ? "light"
                : "dark";
          setTheme(target);
          return [{ text: `→ switched to ${target} mode`, tone: "accent" }];
        }
        case "email":
        case "contact":
          navigator.clipboard?.writeText(profile.email).catch(() => {});
          return [
            { text: profile.email, tone: "fg" },
            { text: "copied to clipboard ✓", tone: "accent" },
          ];
        case "resume":
        case "cv":
          window.open(profile.resumeUrl, "_blank");
          return [{ text: "→ opening résumé.pdf", tone: "accent" }];
        case "social":
          return [
            { text: `github    ${profile.socials.github}`, tone: "muted" },
            { text: `linkedin  ${profile.socials.linkedin}`, tone: "muted" },
          ];
        case "gh":
        case "github":
          window.open(profile.socials.github, "_blank");
          return [{ text: "→ opening github", tone: "accent" }];
        case "linkedin":
          window.open(profile.socials.linkedin, "_blank");
          return [{ text: "→ opening linkedin", tone: "accent" }];
        case "sudo":
          if (arg.replace(/-/g, " ").includes("hire me"))
            return [
              { text: "[sudo] password for recruiter: ********", tone: "muted" },
              { text: "Access granted ✓", tone: "accent" },
              { text: `→ ${profile.email}`, tone: "fg" },
            ];
          return [
            {
              text: "sudo: permission denied — nice try. (try 'sudo hire-me')",
              tone: "muted",
            },
          ];
        case "echo":
          return [{ text: rest.join(" "), tone: "muted" }];
        case "date":
          return [{ text: new Date().toString(), tone: "muted" }];
        case "clear":
          return "CLEAR";
        default:
          return [
            { text: `command not found: ${cmd} — type 'help'`, tone: "muted" },
          ];
      }
    },
    [resolvedTheme, setTheme]
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input;
    const result = handle(raw);
    if (result === "CLEAR") setHistory([]);
    else setHistory((h) => [...h, { input: raw, lines: result }]);
    if (raw.trim()) setLog((l) => [...l, raw]);
    setInput("");
    setHistPos(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (log.length === 0) return;
      const next = histPos === null ? log.length - 1 : Math.max(0, histPos - 1);
      setHistPos(next);
      setInput(log[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histPos === null) return;
      const next = histPos + 1;
      if (next >= log.length) {
        setHistPos(null);
        setInput("");
      } else {
        setHistPos(next);
        setInput(log[next]);
      }
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface/80 shadow-2xl shadow-black/10 backdrop-blur-sm">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-faint/40" />
          <span className="h-3 w-3 rounded-full bg-faint/40" />
          <span className="h-3 w-3 rounded-full bg-faint/40" />
        </span>
        <span className="ml-2 font-mono text-xs text-faint">
          anish@portfolio — zsh
        </span>
        {booted && (
          <span className="ml-auto font-mono text-[10px] text-faint">
            interactive ↵
          </span>
        )}
      </div>

      {/* body */}
      <div
        ref={bodyRef}
        onClick={() => booted && inputRef.current?.focus()}
        className="h-72 space-y-2 overflow-y-auto p-5 font-mono text-[13px] leading-relaxed sm:text-sm"
      >
        {boot.map((line, i) => (
          <BootRow key={`boot-${i}`} line={line} />
        ))}

        {!booted && (curCmd || curOut) && (
          <div className="space-y-1">
            <div className="flex gap-2">
              <span className="text-accent">$</span>
              <span className="text-fg">
                {curCmd}
                {!curOut && (
                  <span className="ml-0.5 inline-block h-4 w-2 -translate-y-px bg-fg align-middle animate-caret-blink" />
                )}
              </span>
            </div>
            {curOut && <BootOut line={curOut} />}
          </div>
        )}

        {booted && (
          <>
            <div className="text-faint">
              type <span className="text-accent">help</span> to explore — or
              poke around.
            </div>

            {history.map((entry, i) => (
              <div key={i} className="space-y-1">
                <div className="flex gap-2">
                  <span className="text-accent">$</span>
                  <span className="break-all text-fg">{entry.input}</span>
                </div>
                {entry.lines.map((l, j) => (
                  <div
                    key={j}
                    className={`whitespace-pre-wrap break-words pl-4 ${
                      toneClass[l.tone ?? "muted"]
                    }`}
                  >
                    {l.text}
                  </div>
                ))}
              </div>
            ))}

            <form onSubmit={onSubmit} className="flex gap-2">
              <span className="text-accent">$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="Interactive terminal"
                style={{ caretColor: "rgb(var(--accent))" }}
                className="flex-1 bg-transparent text-fg outline-none placeholder:text-faint"
                placeholder="help"
              />
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function BootRow({ line }: { line: BootLine }) {
  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <span className="text-accent">$</span>
        <span className="text-fg">{line.cmd}</span>
      </div>
      <BootOut line={line} />
    </div>
  );
}

function BootOut({ line }: { line: BootLine }) {
  if (line.accent)
    return (
      <div className="pl-4 text-accent">
        <span className="mr-1 inline-block animate-pulse-dot">●</span>
        {line.out.replace(/^●\s*/, "")}
      </div>
    );
  return <div className="pl-4 text-muted">{line.out}</div>;
}
