import Image from "next/image";

/**
 * AtmosphereBackdrop
 * ------------------
 * Thin wrapper that renders a licensed painterly artwork as a full-bleed,
 * slowly drifting background with dark gradient + vignette overlays so overlaid
 * text stays legible (matching the reference site's atmospheric vignetting).
 *
 * Artwork lives in /public/images. To swap an image later, either pass a `src`
 * prop or edit the VARIANT_SRC map below — the drift + overlay treatment stays.
 */

type Variant = "sky" | "ocean" | "stone" | "storm" | "cove";

const VARIANT_SRC: Record<Variant, string> = {
  sky: "/images/img-33.png", // hero stormy sky + ocean
  ocean: "/images/img-26.png", // dark ocean w/ ships + compass (footer band)
  stone: "/images/img-26.png", // reused dark ocean for the stats wall
  storm: "/images/img-23.png", // dense storm clouds (availability card)
  cove: "/images/img-32.png", // glass laptop in an ocean cove (skills preview)
};

export default function AtmosphereBackdrop({
  variant = "sky",
  src,
  className = "",
  priority = false,
  overlay = "default",
}: {
  variant?: Variant;
  src?: string;
  className?: string;
  priority?: boolean;
  overlay?: "default" | "heavy" | "light";
}) {
  const imageSrc = src ?? VARIANT_SRC[variant];

  const overlayGradient =
    overlay === "heavy"
      ? "linear-gradient(180deg, rgba(5,5,7,0.78) 0%, rgba(5,5,7,0.6) 45%, rgba(5,5,7,0.85) 100%)"
      : overlay === "light"
        ? "linear-gradient(180deg, rgba(5,5,7,0.18) 0%, rgba(5,5,7,0.06) 50%, rgba(5,5,7,0.5) 100%)"
        : "linear-gradient(180deg, rgba(5,5,7,0.55) 0%, rgba(5,5,7,0.35) 45%, rgba(5,5,7,0.7) 100%)";

  const vignette =
    overlay === "light"
      ? "radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)"
      : "radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.6) 100%)";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Real artwork, slowly drifting/scaling for subtle life */}
      <div className="absolute inset-0 animate-drift-slow scale-110">
        <Image
          src={imageSrc}
          alt=""
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Dark gradient wash for legibility */}
      <div className="absolute inset-0" style={{ background: overlayGradient }} />

      {/* Radial vignette to keep edges dark */}
      <div className="absolute inset-0" style={{ background: vignette }} />

      {/* Fine grain overlay (self-contained SVG feTurbulence) */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.06] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id={`grain-${variant}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${variant})`} />
      </svg>
    </div>
  );
}
