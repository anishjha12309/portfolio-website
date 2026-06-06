"use client";

import { ThemeProvider } from "next-themes";
import { Cursor } from "@/components/Cursor";
import { CommandPalette } from "@/components/CommandPalette";
import { ConsoleSignature } from "@/components/ConsoleSignature";
import { ScrollProgress } from "@/components/ScrollProgress";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <ScrollProgress />
      {children}
      <Cursor />
      <CommandPalette />
      <ConsoleSignature />
    </ThemeProvider>
  );
}
