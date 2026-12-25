/**
 * Turns scroll position into T, the story parameter (see docs/design.md).
 * T rests on a stop while its text is on screen and travels only between texts.
 */
export type Stop = { t: number; from: number; to: number };
export type Story = { stops: Stop[]; cover: { from: number; to: number } };

export function measure(): Story {
  const view = document.documentElement.clientHeight;
  const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
  const stops: Stop[] = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
    const t = Number(el.dataset.stop);
    const start = top(el);
    if (t === 0) return { t, from: 0, to: 0 };
    return { t, from: start - view * 0.76, to: start + el.offsetHeight - view * 0.34 };
  });

  const covers = [...document.querySelectorAll<HTMLElement>("[data-cover]")];
  const cover = { from: Infinity, to: Infinity };
  if (covers.length) {
    cover.from = top(covers[0]);
    cover.to = top(covers[covers.length - 1]) + covers[covers.length - 1].offsetHeight - view;
    stops.push({ t: 5.9, from: cover.from, to: cover.from }, { t: 6, from: cover.to, to: cover.to });
  }
  stops.sort((a, b) => a.t - b.t);
  for (let i = 1; i < stops.length; i++) {
    stops[i].from = Math.max(stops[i].from, stops[i - 1].to + 1);
    stops[i].to = Math.max(stops[i].to, stops[i].from);
  }
  return { stops, cover };
}

export function storyAt({ stops }: Story, y: number) {
  let previous = stops[0];
  if (!previous || y <= previous.to) return previous?.t ?? 0;
  for (const stop of stops) {
    if (y < stop.from) return previous.t + ((stop.t - previous.t) * (y - previous.to)) / (stop.from - previous.to);
    if (y <= stop.to) return stop.t;
    previous = stop;
  }
  return previous.t;
}

export type Place = { t: number; within: number };

/** Where the reader is, in a form that survives a change of layout. */
export function placeAt(story: Story, y: number): Place {
  const t = storyAt(story, y);
  const stop = story.stops.find((s) => s.t === t);
  return { t, within: stop && stop.to > stop.from ? Math.min(1, Math.max(0, (y - stop.from) / (stop.to - stop.from))) : 0 };
}

/** The scroll position of a place, the inverse of placeAt. */
export function scrollTo({ stops }: Story, { t, within }: Place) {
  const i = stops.findIndex((s) => s.t >= t);
  if (i < 0) return 0;
  const next = stops[i];
  if (next.t === t || i === 0) return next.from + within * (next.to - next.from);
  const previous = stops[i - 1];
  return previous.to + ((next.from - previous.to) * (t - previous.t)) / (next.t - previous.t);
}

/** The stop nearest to the reader, for scenes that cut from one to the next instead of moving. */
export function nearestStop({ stops }: Story, y: number) {
  const distance = (s: Stop) => Math.max(s.from - y, y - s.to, 0);
  return stops.reduce((best, s) => (distance(s) < distance(best) ? s : best), stops[0])?.t ?? 0;
}
