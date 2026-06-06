import { Reveal } from "./Reveal";

export function SectionHeading({
  index,
  kicker,
  title,
}: {
  index: string;
  kicker: string;
  title: string;
}) {
  return (
    <div className="mb-12 sm:mb-16">
      <Reveal>
        <p className="mb-4 font-mono text-xs text-accent">
          <span className="text-faint">{"// "}</span>
          {index} — {kicker}
        </p>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="font-display text-fluid-section font-semibold tracking-tightest text-fg">
          {title}
        </h2>
      </Reveal>
    </div>
  );
}
