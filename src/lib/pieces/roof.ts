/*
  Roof Packing (brief section 9). Pure functions, no DOM.
  Ported from concept.html `roof()`. An illustration of the idea behind
  PVhane, not its production layout engine.

  Units are metres, y points up, the eave is the bottom edge y = 0.
*/

export type Pt = [number, number];

/* Module: portrait only, 430 Wp. The gap is applied as grid pitch. */
export const MOD = { w: 1.134, h: 1.722, gap: 0.02, wp: 430 } as const;
export const SETBACK = 0.5;
export const CLEARANCE = 0.3;
export const GRID = 16; /* 16 x 16 = 256 offsets per cell period */
export const MS_PER_OFFSET = 7;

export type Roof = {
  poly: Pt[];
  inset: Pt[];
  /* chimney box [xmin, ymin, xmax, ymax] */
  obs: [number, number, number, number];
  W: number;
  D: number;
};

/* Lehmer / MINSTD generator. Products stay below 2^46, exact in doubles. */
export function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/*
  Line offset and re-intersect, valid for a convex counter-clockwise polygon.
  out[i] stays index-aligned with poly[i].
*/
export function offsetConvex(poly: Pt[], s: number): Pt[] {
  const n = poly.length;
  const lines = poly.map((a, i) => {
    const b = poly[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    const nx = -dy / L;
    const ny = dx / L;
    return { p: [a[0] + nx * s, a[1] + ny * s] as Pt, d: [dx, dy] as Pt };
  });
  return poly.map((_, i) => {
    const l1 = lines[(i + n - 1) % n];
    const l2 = lines[i];
    const den = l1.d[0] * l2.d[1] - l1.d[1] * l2.d[0];
    const t =
      ((l2.p[0] - l1.p[0]) * l2.d[1] - (l2.p[1] - l1.p[1]) * l2.d[0]) / den;
    return [l1.p[0] + l1.d[0] * t, l1.p[1] + l1.d[1] * t] as Pt;
  });
}

export function insideConvex(poly: Pt[], p: Pt): boolean {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < -1e-9)
      return false;
  }
  return true;
}

/*
  One deterministic roof per seed. The order of r() calls is load-bearing:
  each taper consumes one draw for the probability test and a second only
  when the test fails.
*/
export function makeRoof(seed: number): Roof {
  const r = rand(seed * 7919 + 1);
  const W = 10.5 + r() * 3.5;
  const D = 5.6 + r() * 1.8;
  const s1 = r() < 0.25 ? 0 : 0.6 + r() * 2.4;
  const s2 = r() < 0.25 ? 0 : 0.6 + r() * 2.4;
  const poly: Pt[] = [
    [0, 0],
    [W, 0],
    [W - s1, D],
    [s2, D],
  ];
  const inset = offsetConvex(poly, SETBACK);
  const ow = 0.75 + r() * 0.45;
  const oh = 0.75 + r() * 0.7;
  const ox = 1.5 + r() * (W - 3 - ow);
  const oy = 1.0 + r() * (D - 2 - oh);
  return { poly, inset, obs: [ox, oy, ox + ow, oy + oh], W, D };
}

/* One candidate layout: rows bottom to top, columns left to right. */
export function place(R: Roof, ox: number, oy: number): Pt[] {
  const cw = MOD.w + MOD.gap;
  const ch = MOD.h + MOD.gap;
  const o = R.obs;
  const mods: Pt[] = [];
  for (let y = oy; y + MOD.h <= R.D; y += ch) {
    for (let x = ox; x + MOD.w <= R.W; x += cw) {
      const corners: Pt[] = [
        [x, y],
        [x + MOD.w, y],
        [x + MOD.w, y + MOD.h],
        [x, y + MOD.h],
      ];
      if (!corners.every((p) => insideConvex(R.inset, p))) continue;
      if (
        x < o[2] + CLEARANCE &&
        x + MOD.w > o[0] - CLEARANCE &&
        y < o[3] + CLEARANCE &&
        y + MOD.h > o[1] - CLEARANCE
      )
        continue;
      mods.push([x, y]);
    }
  }
  return mods;
}

/* The 256 grid offsets over one cell period; x is the outer loop. */
export function trials(): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++)
      out.push([
        (i / GRID) * (MOD.w + MOD.gap),
        (j / GRID) * (MOD.h + MOD.gap),
      ]);
  return out;
}

export type Search = {
  R: Roof;
  trials: Pt[];
  best: { mods: Pt[]; ox: number; oy: number };
};

/*
  Scores every offset up front; the on-screen sweep is a replay. The score is
  module count alone, and strict ">" keeps the first offset on a tie.
*/
export function search(seed: number): Search {
  const R = makeRoof(seed);
  const T = trials();
  let best: Search["best"] | null = null;
  for (const [ox, oy] of T) {
    const m = place(R, ox, oy);
    if (!best || m.length > best.mods.length) best = { mods: m, ox, oy };
  }
  return { R, trials: T, best: best! };
}

export function kWp(count: number): number {
  return (count * MOD.wp) / 1000;
}

export function settledReadout(count: number): string {
  return `${count} modules · ${kWp(count).toFixed(1)} kWp`;
}

export function sweepReadout(k: number, fit: number): string {
  return `offset ${k + 1}/${GRID * GRID} · ${fit} fit`;
}

/*
  Sweep clock. Advances by the time between consecutive frames, clamped to
  MAX_FRAME_STEP, so a plate that was off-screen or in a hidden tab resumes
  where it paused instead of skipping ahead, and a slow device still finishes.
  The prototype timed the sweep from mount, so it usually ran out of sight.
*/
export const MAX_FRAME_STEP = 50;

export type SweepClock = { elapsed: number; last: number; done: boolean };

export function newClock(reducedMotion: boolean): SweepClock {
  return { elapsed: 0, last: 0, done: reducedMotion };
}

/** Advance one frame. Returns the offset index to show, or -1 once settled. */
export function tick(clock: SweepClock, now: number, total: number): number {
  if (clock.done) return -1;
  if (clock.last) clock.elapsed += Math.min(now - clock.last, MAX_FRAME_STEP);
  clock.last = now;
  const k = Math.min(total - 1, Math.floor(clock.elapsed / MS_PER_OFFSET));
  if (k >= total - 1) {
    clock.done = true;
    return -1;
  }
  return k;
}
