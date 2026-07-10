const TAGLINES = [
  "Ship Products, Not Just Prototypes",
  "Engineer Systems, Not Just Screens",
  "I Build the Pipeline, You Get the Insight",
  "I Shape Real-Time Experiences",
  "Code Beyond Features, Create Impact",
];

function Track({ reverse = false }: { reverse?: boolean }) {
  // Duplicate the sequence so the -50% translate loops seamlessly.
  const items = [...TAGLINES, ...TAGLINES];
  return (
    <div
      className={`flex w-max shrink-0 items-center gap-10 pr-10 ${
        reverse ? "animate-marquee [animation-direction:reverse]" : "animate-marquee"
      }`}
    >
      {items.map((t, idx) => (
        <span key={idx} className="flex items-center gap-10 whitespace-nowrap">
          <span
            className="font-serif text-black"
            style={{ fontSize: "clamp(1.5rem, 4vw, 3rem)" }}
          >
            {t.split(",")[0]}
            {t.includes(",") ? "," : ""}
            {t.includes(",") && (
              <span className="italic"> {t.split(",").slice(1).join(",").trim()}</span>
            )}
          </span>
          <span aria-hidden className="text-black/50">
            ◎
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    // overflow-x-clip clips the rotated/scaled band's horizontal bleed (so it
    // can't create horizontal page scroll) while leaving overflow-y visible —
    // so the tilted band's top/bottom corners still bleed off-screen and it
    // stays a clean full-bleed slant instead of getting its corners shaved.
    // Local to this component: does not touch html/body overflow, so the
    // sticky + GSAP ScrollTrigger animations elsewhere are unaffected.
    <div className="relative z-10 overflow-x-clip">
      <section
        aria-label="Guiding principles marquee"
        className="overflow-hidden bg-bright py-6"
        style={{ transform: "rotate(-2.5deg) scale(1.04)" }}
      >
        <div className="flex overflow-hidden">
          <Track />
          <Track />
        </div>
      </section>
    </div>
  );
}
