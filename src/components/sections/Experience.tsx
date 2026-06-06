import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { experience } from "@/lib/data";

export function Experience() {
  return (
    <section
      id="experience"
      className="container-px scroll-mt-24 py-24 sm:py-32"
    >
      <SectionHeading
        index="02"
        kicker="experience"
        title="Where I've shipped."
      />

      <div className="space-y-px overflow-hidden rounded-xl border border-line bg-line">
        {experience.map((job, i) => (
          <Reveal
            key={job.company}
            delay={i * 0.05}
            className="group bg-bg p-6 transition-colors hover:bg-surface/60 sm:p-8"
          >
            <div className="grid gap-6 lg:grid-cols-[0.8fr_2fr]">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-xs text-faint">
                    {job.mode}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-fg">
                  {job.company}
                </h3>
                <p className="mt-1 text-sm text-muted">{job.role}</p>
                <p className="mt-1 font-mono text-xs text-faint">
                  {job.period}
                </p>
              </div>

              <div>
                <ul className="space-y-4">
                  {job.points.map((p, j) => (
                    <li
                      key={j}
                      className="flex gap-3 text-pretty text-[15px] leading-relaxed text-muted"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {job.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-line px-2.5 py-1 font-mono text-xs text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
