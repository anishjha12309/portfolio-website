"use client";

import Image from "next/image";
import { useReveal } from "@/lib/useReveal";

export default function About() {
  const ref = useReveal<HTMLElement>();

  return (
    <section id="about" ref={ref} className="relative py-28 md:py-40">
      <div className="shell">
        {/* Small framed art + caption, upper-right (echoes reference desktop-03) */}
        <div className="reveal mb-16 flex items-start justify-end gap-4">
          <div className="relative hidden h-16 w-28 overflow-hidden rounded-[6px] border border-hairline sm:block">
            <Image
              src="/images/img-28.png"
              alt="Painterly crowd photographing a scene through a phone — technology meeting people."
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>
          <p className="font-serif text-[15px] leading-tight text-ink/70">
            <span className="italic text-bright">Engineering</span> that
            <br />
            drives <span className="italic text-bright">impact</span>
          </p>
        </div>

        <p className="eyebrow reveal mb-10">
          <span className="text-accent">✦</span> My Story
        </p>

        <div className="max-w-4xl">
          <p
            className="reveal font-light leading-[1.3] tracking-tightest text-ink"
            style={{ fontSize: "clamp(1.5rem, 3.2vw, 2.6rem)" }}
          >
            I&apos;m a{" "}
            <span className="text-bright">full-stack engineer</span> and{" "}
            <span className="text-bright">AI-systems builder</span> who moves
            from idea to shipped product in{" "}
            <span className="font-serif italic text-bright">
              weeks, not quarters.
            </span>{" "}
            I combine modern frontend craft with backend and AI engineering —
            React and Next.js on one side, FastAPI, RAG pipelines, and Postgres
            on the other — to build products that are fast, intelligent, and
            dependable. Ship fast, instrument everything, iterate constantly.
          </p>

          <p className="reveal mt-10 max-w-2xl text-[17px] leading-[1.5] text-ink/75">
            I believe engineering should be invisible — the interface feels
            instant, the pipeline just works, and the product gets out of the
            user&apos;s way.
          </p>

          <p className="reveal mt-16 font-serif text-[22px] italic text-bright md:text-[28px]">
            Engineering that drives impact
          </p>
        </div>
      </div>
    </section>
  );
}
