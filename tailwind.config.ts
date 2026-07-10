import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Corrected palette: near-black canvas, off-white ink, one blue accent.
        canvas: "#050505",
        ink: "#E1E1E1",
        bright: "#FFFFFF",
        accent: "#0099FF",
        hairline: "rgba(225,225,225,0.18)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-nyght)", "Georgia", "serif"],
      },
      letterSpacing: {
        eyebrow: "0.02em",
        tightest: "-0.03em",
        hero: "-0.05em",
      },
      maxWidth: {
        shell: "1440px",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%, -1.5%, 0) scale(1.06)" },
        },
        driftSlow: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1.05)" },
          "50%": { transform: "translate3d(-2.5%, 2%, 0) scale(1.12)" },
        },
        shimmer: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        drift: "drift 22s ease-in-out infinite",
        "drift-slow": "driftSlow 34s ease-in-out infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
