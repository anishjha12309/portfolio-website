import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { stats } from "@/lib/data";

export function About() {
  return (
    <section id="about" className="container-px scroll-mt-24 py-24 sm:py-32">
      <SectionHeading index="01" kicker="about" title="Building the full stack, end to end." />

      <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6 text-pretty text-lg leading-relaxed text-muted">
          <Reveal>
            <p>
              I&apos;m a full-stack engineer who likes living across the whole
              stack — modelling data in{" "}
              <span className="text-fg">PostgreSQL</span>, wiring real-time
              services with <span className="text-fg">Socket.IO</span> and{" "}
              <span className="text-fg">tRPC</span>, and shipping interfaces in{" "}
              <span className="text-fg">Next.js</span> that feel fast and
              considered.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p>
              Lately I&apos;ve been deep in{" "}
              <span className="text-fg">AI engineering</span> — RAG pipelines on
              pgvector, multi-provider LLM orchestration with fault-tolerant
              fallbacks, and streaming server actions. I care about
              performance budgets, type-safety, and animation that earns its
              place.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="font-mono text-sm text-faint">
              {"// currently: Full Stack Intern @ WiredLeap · final-year B.Tech CSE"}
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
          {stats.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 0.06}
              className="bg-bg p-6"
            >
              <div className="font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
                {s.value}
              </div>
              <div className="mt-2 text-sm text-muted">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
