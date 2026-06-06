"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

export default function NotFound() {
  const path = usePathname();

  return (
    <main className="grid min-h-svh place-items-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface/80 shadow-2xl shadow-black/10 backdrop-blur-sm"
      >
        {/* chrome */}
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-faint/40" />
            <span className="h-3 w-3 rounded-full bg-faint/40" />
            <span className="h-3 w-3 rounded-full bg-faint/40" />
          </span>
          <span className="ml-2 font-mono text-xs text-faint">
            404 — route not found
          </span>
        </div>

        {/* body */}
        <div className="space-y-3 p-6 font-mono text-[13px] leading-relaxed sm:text-sm">
          <div className="flex gap-2">
            <span className="text-accent">$</span>
            <span className="break-all text-fg">cd {path}</span>
          </div>
          <div className="text-muted">
            bash: cd: {path}: No such file or directory
          </div>

          <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-line bg-bg/60 p-4 text-muted">
            {"{"}
            {"\n"}  <span className="text-accent">&quot;status&quot;</span>:{" "}
            <span className="text-fg">404</span>,{"\n"}  <span className="text-accent">&quot;route&quot;</span>:{" "}
            <span className="text-fg">&quot;{path}&quot;</span>,{"\n"}  <span className="text-accent">&quot;message&quot;</span>:{" "}
            <span className="text-fg">&quot;this page doesn&apos;t exist (yet)&quot;</span>
            {"\n"}
            {"}"}
          </pre>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <Link
              href="/"
              data-cursor="hover"
              className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-bg transition-transform hover:-translate-y-0.5"
            >
              cd ~ <span className="text-bg/70">home</span>
            </Link>
            <span className="animate-caret-blink inline-block h-4 w-2 bg-fg align-middle" />
          </div>
        </div>
      </motion.div>
    </main>
  );
}
