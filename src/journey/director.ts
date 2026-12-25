/** Everything the scene shows at story time T. Pure, so any moment can be inspected on its own. */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const between = (t: number, a: number, b: number, c: number, d: number) => ramp(t, a, b) * (1 - ramp(t, c, d));

/** Eased interpolation through [T, value] keys. */
function track(t: number, keys: readonly (readonly [number, number])[]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, to] = keys[i];
    if (t <= b) {
      const [a, from] = keys[i - 1];
      return from + (to - from) * ramp(t, a, b);
    }
  }
  return keys[keys.length - 1][1];
}

/** Slow to start, then rushing: used for the two great leaps. */
function leap(t: number, a: number, b: number, from: number, to: number) {
  const x = clamp((t - a) / (b - a));
  const eased = x * x * x * (x * (6 * x - 15) + 10);
  return from + (to - from) * eased ** 2.2;
}

export const ARRIVAL = 802701;
export const LAST = 30_000_000;

export function direct(t: number, today: number) {
  const year = t <= 4 ? track(t, [[0, today], [1, 2022], [2, 2024], [3, 2026], [4, 2026]]) : t <= 6 ? leap(t, 4.05, 4.95, 2026, ARRIVAL) : leap(t, 6.05, 6.9, ARRIVAL, LAST);
  const outside = ramp(t, 0.16, 0.5);
  const fall = 1 - ramp(t, 4.1, 4.3);
  const hill = outside * fall;

  return {
    year,
    /** Direction time is running, for the lever: the first journey goes back. */
    heading: t < 1 ? -1 : 1,
    /** The name rolls up out of the picture, then the year rises from behind the skyline. */
    nameUp: ramp(t, 0.08, 0.37),
    yearUp: ramp(t, 0.4, 0.8),
    /** Days passed on the hill. The fraction is the hour. */
    days: track(t, [[0, 2.7], [0.85, 1.13], [1, 1.13], [1.85, 2.2], [2, 2.2], [2.85, 3.29], [3, 3.29], [3.85, 4.36], [4, 4.36], [4.93, 34.22]]),
    great: between(t, 4.12, 4.34, 4.74, 4.93),
    gold: ramp(t, 4.7, 4.8),
    end: ramp(t, 5.91, 5.98),
    ember: ramp(t, 6.2, 6.85),

    room: 1 - ramp(t, 0.06, 0.46),
    guests: 1 - ramp(t, 0.02, 0.3),
    /** The housekeeper crosses the room like a rocket. */
    watchett: clamp((t - 0.05) / 0.16),

    delhi: hill,
    mound: outside * (1 - ramp(t, 4.7, 4.85)),
    sapling: ramp(t, 0.55, 0.85) * (1 - ramp(t, 1.3, 1.6)),
    neem: ramp(t, 1.35, 1.8) * (1 - ramp(t, 3.3, 3.6)),
    banyan: ramp(t, 3.35, 3.85) * fall,
    scaffold: ramp(t, 1.15, 1.7) * (1 - ramp(t, 2.3, 2.6)),
    housing: ramp(t, 2.35, 2.8) * fall,
    crane: ramp(t, 1.3, 1.9) * (1 - ramp(t, 3.4, 3.75)),
    office: ramp(t, 2.2, 2.85) * fall,
    highrise: ramp(t, 3.2, 3.85) * fall,
    metro: ramp(t, 2.4, 2.9) * fall,

    city: between(t, 4.26, 4.42, 4.56, 4.7),
    valley: ramp(t, 4.68, 4.86) * (1 - ramp(t, 5.91, 5.98)),
    garden: ramp(t, 4.78, 4.95) * (1 - ramp(t, 5.91, 5.98)),
    sphinx: ramp(t, 4.84, 4.98) * (1 - ramp(t, 5.91, 5.98)),
    /** The machine is dragged away while the reader looks around. */
    stolen: ramp(t, 5.02, 5.4) * (1 - ramp(t, 5.91, 5.98)),
    beach: ramp(t, 6.3, 6.75),
    clouds: ramp(t, 0.6, 0.95) * (1 - ramp(t, 4.08, 4.2)) + ramp(t, 4.88, 4.99) * (1 - ramp(t, 5.91, 5.98)),
  };
}

export type Moment = ReturnType<typeof direct>;
