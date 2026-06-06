import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { skills } from "@/lib/data";

export function Skills() {
  return (
    <section id="stack" className="container-px scroll-mt-24 py-24 sm:py-32">
      <SectionHeading
        index="04"
        kicker="stack"
        title="Tools I reach for."
      />

      <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group, i) => (
          <Reveal
            key={group.label}
            delay={(i % 3) * 0.06}
            className="bg-bg p-6 transition-colors hover:bg-surface/50"
          >
            <h3 className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-faint">
              <span className="text-accent">›</span>
              {group.label}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  data-cursor="hover"
                  className="cursor-default rounded-md border border-line bg-surface/40 px-2.5 py-1 text-sm text-muted transition-colors hover:border-accent/50 hover:text-fg"
                >
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
