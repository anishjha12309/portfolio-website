"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { person } from "@/content/site";
import { measure, nearestStop, placeAt, scrollTo, storyAt, type Place, type Story } from "@/journey/story";
import type { Box, Stage } from "@/stage";
import styles from "./Journey.module.css";

const [first, ...rest] = person.name.toUpperCase().split(" ");
const NAME = [[first, ...rest].join(" ")];
const NAME_TALL = [first, rest.join(" ")];

/** Links within the page glide to their target, or take `data-ride` seconds. Without scripts they jump. */
function rides(lenis: Lenis) {
  let pulled: HTMLElement | undefined;
  const release = () => {
    delete pulled?.dataset.pulled;
    pulled = undefined;
  };
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = document.querySelector<HTMLElement>(link.hash);
    if (!target) return;
    event.preventDefault();
    release();
    pulled = link;
    link.dataset.pulled = "";
    lenis.scrollTo(target, {
      duration: Number(link.dataset.ride ?? 1.6),
      easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
      onComplete: () => {
        release();
        history.pushState(null, "", link.hash);
        target.focus({ preventScroll: true });
      },
    });
  };
  document.addEventListener("click", onClick);
  // Taking over the scroll ends the ride without a completion call.
  window.addEventListener("wheel", release, { passive: true });
  window.addEventListener("touchstart", release, { passive: true });
  return () => {
    document.removeEventListener("click", onClick);
    window.removeEventListener("wheel", release);
    window.removeEventListener("touchstart", release);
  };
}

/** The scene behind the page, driven by scrolling. The page reads fine without it. */
export default function Journey() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = matchMedia("(pointer: coarse), (max-width: 820px)").matches;
    const today = new Date().getFullYear();
    const cleanups: (() => void)[] = [];
    let stage: Stage | undefined;
    let lenis: Lenis | undefined;
    let story: Story = measure();
    let frame = 0;
    let last = 0;
    let ended = false;
    let ready = false;
    let pointer: { x: number; y: number } | null = null;
    /** Lowered when the device can't keep up. */
    let quality = 1;
    let slow = 0;
    /** Seconds between frames when nothing is drawn: the pace the screen allows. */
    let pace = 1 / 30;
    let wave = -1;
    let drawn = "";
    let drawnAt = 0;
    /** When the reader last scrolled or moved the pointer. */
    let stirred = 0;
    let position = 0;
    let settled = Infinity;
    /** The canvas is taller than the visible page while a phone shows its toolbar. */
    let view = { width: window.innerWidth, height: window.innerHeight };
    /** How far the opening reaches below the first screen, on short windows. */
    let overflow = 0;
    let place: Place = { t: 0, within: 0 };
    let breadth = window.innerWidth;

    const on = <K extends keyof WindowEventMap>(type: K, run: (event: WindowEventMap[K]) => void) => {
      window.addEventListener(type, run, { passive: true });
      cleanups.push(() => window.removeEventListener(type, run));
    };

    const opening = document.getElementById("top")!;
    let leaving = 1;
    const texts = [...document.querySelectorAll<HTMLElement>("[data-quiet]")];
    const bars = [...document.querySelectorAll<HTMLElement>("[data-bar]")];
    const grounds = [...document.querySelectorAll<HTMLElement>("[data-ground]")];
    const underBar = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.top <= 84 && r.bottom > 24;
    };

    /** The two texts nearest the middle of the screen, as boxes in the scene's units. */
    const quiet = (): Box[] => {
      const { width: w, height: h } = view;
      return texts
        .map((el) => ({ r: el.getBoundingClientRect(), ink: el.dataset.quiet === "ink", strength: opening.contains(el) ? leaving : 1 }))
        .filter(({ r }) => r.width && r.bottom > -80 && r.top < h + 80)
        .sort((a, b) => Math.abs(a.r.top + a.r.bottom - h) - Math.abs(b.r.top + b.r.bottom - h))
        .slice(0, 2)
        .map(({ r, ink, strength }) => ({
          ink,
          strength,
          x: ((r.left + r.right) / 2 - w / 2) / h,
          y: 0.5 - (r.top + r.bottom) / 2 / h,
          halfWidth: r.width / 2 / h,
          halfHeight: r.height / 2 / h,
        }));
    };

    const size = () => {
      story = measure();
      // A new width reflows the page. Take the reader back to the same words.
      if (window.innerWidth !== breadth) {
        breadth = window.innerWidth;
        const top = scrollTo(story, place);
        if (lenis) {
          // Lenis measures the page a moment later and would stop at its old height.
          lenis.resize();
          lenis.scrollTo(top, { immediate: true, force: true });
        } else window.scrollTo({ top, behavior: "instant" });
      }
      const box = canvas.current;
      if (box) view = { width: box.clientWidth, height: box.clientHeight };
      overflow = Math.max(0, opening.offsetHeight - window.innerHeight);
      const { width, height } = view;
      const density = Math.min(window.devicePixelRatio, 2, Math.sqrt(4.4e6 / (width * height)));
      const bar = document.querySelector("header")?.offsetHeight ?? 64;
      const words = opening.querySelector<HTMLElement>("[data-quiet]");
      stage?.resize(width, height, density * quality, { bar, words: words ? words.offsetTop : Infinity });
      drawn = "";
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      lenis?.raf(now);
      // Safari reports negative positions while the page bounces at the top.
      const y = Math.max(0, window.scrollY);
      const t = still ? nearestStop(story, y) : storyAt(story, y);
      const covered = y >= story.cover.from && y <= story.cover.to;
      if (y !== position) stirred = now;
      if (window.innerWidth === breadth) place = placeAt(story, y);

      // The opening words fade before they would cross the machine.
      const fade = still ? 1 : 1 - Math.min(1, Math.max(0, ((y - overflow) / window.innerHeight - 0.06) / 0.22));
      if (fade !== leaving) {
        leaving = fade;
        opening.style.opacity = String(fade);
        opening.style.visibility = fade ? "" : "hidden";
      }

      const tone = bars.find(underBar)?.dataset.bar ?? (stage && ready ? stage.tone(t) : (grounds.find(underBar)?.dataset.ground ?? "dark"));
      if (root.dataset.bar !== tone) root.dataset.bar = tone;

      if (!ready && dt > 0.004) pace = Math.min(pace, dt);
      if (!stage || !ready || covered) return;
      // The next scenes load once the reader sets off, or after a quiet moment.
      const next = Math.floor(t * 4);
      if (next !== wave && (t > 0 || now > settled + 2500)) {
        wave = next;
        void stage.prepare(t + 0.6).then(() => (drawn = ""));
      }
      position = y;
      // Left alone, the scene only drifts, and half the frames are enough.
      if (now - stirred > 1500 && now - drawnAt < 30) return;
      if (still) {
        const key = `${t.toFixed(2)}|${y.toFixed(0)}`;
        if (key === drawn) return;
        drawn = key;
      }
      stage.render({ t, pointer, quiet: quiet(), today }, (now - drawnAt) / 1000);
      drawnAt = now;

      // A struggling device gets fewer pixels rather than fewer frames.
      slow = dt > Math.max(pace * 1.6, 0.024) ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && quality > 0.5) {
        quality *= 0.8;
        slow = 0;
        size();
      }
    };

    const start = async () => {
      if (!still) {
        const { default: Scroll } = await import("lenis");
        if (ended) return;
        lenis = new Scroll({ lerp: 0.1 });
        cleanups.push(rides(lenis), () => lenis?.destroy());
      }
      const box = canvas.current;
      if (!box) return;
      try {
        const { Stage } = await import("@/stage");
        const made = await Stage.create(box, { low, still, name: NAME, nameTall: NAME_TALL });
        if (ended) return made.dispose();
        stage = made;
        size();
        const t = storyAt(story, window.scrollY);
        stage.render({ t, pointer, quiet: [], today }, 0);
        await stage.prepare(t);
        if (ended) return;
        ready = true;
        settled = performance.now();
        root.dataset.stage = "on";
      } catch {
        root.dataset.stage = "off";
      }
    };

    on("resize", size);
    on("pointermove", (e) => {
      stirred = performance.now();
      if (e.pointerType === "mouse") pointer = { x: (e.clientX - view.width / 2) / view.height, y: 0.5 - e.clientY / view.height };
    });
    const watcher = new ResizeObserver(() => (story = measure()));
    watcher.observe(document.body);
    cleanups.push(() => watcher.disconnect());
    // While the graphics context is lost the page looks as it did before the scene started.
    const lost = () => {
      if (!ready) return;
      ready = false;
      delete root.dataset.stage;
    };
    const restored = () => {
      if (!stage) return;
      size();
      ready = true;
      root.dataset.stage = "on";
    };
    const box = canvas.current;
    box?.addEventListener("webglcontextlost", lost);
    box?.addEventListener("webglcontextrestored", restored);
    cleanups.push(() => {
      box?.removeEventListener("webglcontextlost", lost);
      box?.removeEventListener("webglcontextrestored", restored);
    });

    frame = requestAnimationFrame(tick);
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    idle(() => void (ended || start()), { timeout: 1500 });
    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      cleanups.forEach((run) => run());
      stage?.dispose();
      delete root.dataset.stage;
      delete root.dataset.bar;
      opening.removeAttribute("style");
    };
  }, []);

  return (
    <div className={styles.scene} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet="/plates/poster-tall.avif" type="image/avif" />
        <source media="(max-aspect-ratio: 9/10)" srcSet="/plates/poster-tall.webp" />
        <source srcSet="/plates/poster-wide.avif" type="image/avif" />
        <img className={styles.poster} src="/plates/poster-wide.webp" width={1920} height={1200} alt="" fetchPriority="high" decoding="async" />
      </picture>
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
