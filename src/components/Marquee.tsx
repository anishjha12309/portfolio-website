import { marqueeSkills } from "@/lib/data";

export function Marquee() {
  const items = [...marqueeSkills, ...marqueeSkills];
  return (
    <div className="relative overflow-hidden border-y border-line py-5">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg to-transparent"
        aria-hidden
      />
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap will-change-transform">
        {items.map((skill, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-mono text-sm text-muted"
          >
            {skill}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
