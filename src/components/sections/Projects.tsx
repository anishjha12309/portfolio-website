import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { projects } from "@/lib/data";

export function Projects() {
  return (
    <section id="work" className="container-px scroll-mt-24 py-24 sm:py-32">
      <SectionHeading index="03" kicker="work" title="Selected projects." />

      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((project, i) => (
          <Reveal key={project.name} delay={i * 0.08}>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              data-cursor="hover"
              aria-label={`Open ${project.name} live demo`}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/40 p-7 transition-all duration-500 hover:-translate-y-1 hover:border-fg/30 sm:p-8"
            >
              {/* index watermark */}
              <span className="pointer-events-none absolute -right-3 -top-6 select-none font-display text-[7rem] font-bold leading-none text-fg/[0.035] transition-colors group-hover:text-accent/[0.07]">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl font-semibold tracking-tight text-fg">
                    {project.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-accent">
                    {project.highlight}
                  </p>
                </div>
                <span className="font-mono text-xs text-faint">
                  {project.date}
                </span>
              </div>

              <p className="mt-4 text-pretty text-muted">{project.blurb}</p>

              <ul className="mt-5 space-y-3 border-t border-line pt-5">
                {project.points.map((p, j) => (
                  <li
                    key={j}
                    className="flex gap-3 text-pretty text-sm leading-relaxed text-muted"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                    {p}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-line pt-4 font-mono text-[11px] text-faint">
                <span className="text-accent">●</span> main
                <span className="text-line">|</span>
                <span>build passing ✓</span>
                <span className="ml-auto flex items-center gap-1 text-muted transition-colors group-hover:text-accent">
                  visit live
                  <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    ↗
                  </span>
                </span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
