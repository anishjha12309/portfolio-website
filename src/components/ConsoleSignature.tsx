"use client";

import { useEffect } from "react";
import { profile } from "@/lib/data";

export function ConsoleSignature() {
  useEffect(() => {
    const big =
      "color:#bef264;font-family:monospace;font-size:13px;font-weight:700;";
    const dim = "color:#888;font-family:monospace;font-size:12px;";
    const accent = "color:#bef264;font-family:monospace;font-size:12px;";

    // eslint-disable-next-line no-console
    console.log(
      `%c
   ▄▀█ █▄░█ █ █▀ █░█
   █▀█ █░▀█ █ ▄█ █▀█
`,
      big
    );
    // eslint-disable-next-line no-console
    console.log(
      `%cHey, curious dev. 👋  You found the console.%c\n› Built with Next.js + TypeScript + Tailwind + Framer Motion.\n› Try typing 'help' in the hero terminal, or read /humans.txt.\n› Press %c⌘ / Ctrl + K%c anywhere to open the command palette.\n› Say hi → %c${profile.email}`,
      accent,
      dim,
      "color:#bef264;font-family:monospace;font-weight:700;",
      dim,
      accent
    );
  }, []);

  return null;
}
