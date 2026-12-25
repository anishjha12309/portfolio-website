"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Projects.module.css";

// Must match the media query in Projects.module.css.
const PINNED = "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

export default function ProjectsWalk({ children }: { children: ReactNode }) {
  const walkRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const walk = walkRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!walk || !stage || !track) return;

    const media = window.matchMedia(PINNED);
    const panels = Array.from(track.querySelectorAll<HTMLElement>("[data-panel]"));
    let frame = 0;
    let shown = "";

    const measure = () => {
      const travel = track.offsetWidth - stage.clientWidth;
      const rest = panels[panels.length - 1].offsetLeft - travel;
      const stops = panels.map((panel, i) => (i === 0 ? 0 : panel.offsetLeft - rest));
      const hold = (walk.offsetHeight - stage.offsetHeight - travel) / panels.length;
      return { stops, hold };
    };

    const position = (scrolled: number) => {
      const { stops, hold } = measure();
      let left = scrolled;
      for (let i = 0; i < stops.length - 1; i++) {
        left -= hold;
        if (left <= 0) return stops[i];
        const step = stops[i + 1] - stops[i];
        if (left < step) return stops[i] + left;
        left -= step;
      }
      return stops[stops.length - 1];
    };

    const draw = () => {
      const x = media.matches ? position(-walk.getBoundingClientRect().top) : 0;
      const next = x ? `translate3d(${-x}px, 0, 0)` : "";
      if (next !== shown) track.style.transform = shown = next;
    };

    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && media.matches) loop();
      else draw();
    });
    observer.observe(walk);

    // Observing again reports the current intersection, which restarts or parks the loop.
    const onMedia = () => {
      observer.unobserve(walk);
      observer.observe(walk);
    };
    media.addEventListener("change", onMedia);

    const onFocus = (event: FocusEvent) => {
      if (!media.matches || !(event.target instanceof Element)) return;
      const panel = event.target.closest<HTMLElement>("[data-panel]");
      if (!panel) return;
      const box = event.target.getBoundingClientRect();
      if (box.left >= 0 && box.right <= stage.clientWidth && box.top >= 0 && box.bottom <= window.innerHeight) return;
      const i = panels.indexOf(panel);
      const { stops, hold } = measure();
      const start = window.scrollY + walk.getBoundingClientRect().top;
      window.scrollTo({ top: start + stops[i] + (i + 0.5) * hold, behavior: "instant" });
      draw();
    };
    track.addEventListener("focusin", onFocus);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", onMedia);
      track.removeEventListener("focusin", onFocus);
      track.style.transform = "";
    };
  }, []);

  return (
    <div ref={walkRef} className={styles.walk}>
      <div ref={stageRef} className={styles.stage}>
        <div ref={trackRef} className={styles.track}>
          {children}
        </div>
      </div>
    </div>
  );
}
