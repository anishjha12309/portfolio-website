"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { profile } from "@/lib/data";

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; weeks: (Day | null)[][]; total: number };

const LEVELS = [
  "bg-fg/[0.06]",
  "bg-accent/30",
  "bg-accent/50",
  "bg-accent/75",
  "bg-accent",
];

export function GithubActivity() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${profile.githubUser}?y=last`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error("bad status");
        const data: { contributions: Day[] } = await res.json();
        const days = data.contributions ?? [];
        if (days.length === 0) throw new Error("no data");

        // pad so the first column starts on the correct weekday (0 = Sunday)
        const firstDow = new Date(days[0].date).getDay();
        const cells: (Day | null)[] = [
          ...Array<null>(firstDow).fill(null),
          ...days,
        ];
        const weeks: (Day | null)[][] = [];
        for (let i = 0; i < cells.length; i += 7) {
          weeks.push(cells.slice(i, i + 7));
        }
        const total = days.reduce((sum, d) => sum + d.count, 0);
        setState({ status: "ready", weeks, total });
      } catch (e) {
        if ((e as Error).name !== "AbortError")
          setState({ status: "error" });
      }
    })();
    return () => ctrl.abort();
  }, []);

  return (
    <section id="github" className="container-px scroll-mt-24 py-24 sm:py-32">
      <SectionHeading index="05" kicker="git log" title="Contribution graph." />

      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface/40 p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="text-accent">●</span>
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="hover"
                className="link-underline text-fg"
              >
                @{profile.githubUser}
              </a>
            </div>
            <span className="font-mono text-xs text-muted">
              {state.status === "ready"
                ? `${state.total.toLocaleString()} contributions in the last year`
                : state.status === "loading"
                  ? "loading activity…"
                  : "activity unavailable"}
            </span>
          </div>

          {state.status === "error" ? (
            <p className="font-mono text-sm text-faint">
              {"// couldn't reach github right now — "}
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-fg"
              >
                view profile ↗
              </a>
            </p>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="flex min-w-max gap-[3px]">
                {state.status === "loading"
                  ? Array.from({ length: 52 }).map((_, w) => (
                      <div key={w} className="flex flex-col gap-[3px]">
                        {Array.from({ length: 7 }).map((__, d) => (
                          <div
                            key={d}
                            className="h-[11px] w-[11px] animate-pulse rounded-[2px] bg-fg/[0.06]"
                          />
                        ))}
                      </div>
                    ))
                  : state.weeks.map((week, w) => (
                      <div key={w} className="flex flex-col gap-[3px]">
                        {week.map((day, d) =>
                          day ? (
                            <div
                              key={d}
                              title={`${day.count} on ${day.date}`}
                              className={`h-[11px] w-[11px] rounded-[2px] ${LEVELS[day.level]} transition-colors`}
                            />
                          ) : (
                            <div key={d} className="h-[11px] w-[11px]" />
                          )
                        )}
                      </div>
                    ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center justify-end gap-2 font-mono text-[10px] text-faint">
            <span>less</span>
            {LEVELS.map((c, i) => (
              <span key={i} className={`h-[11px] w-[11px] rounded-[2px] ${c}`} />
            ))}
            <span>more</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
