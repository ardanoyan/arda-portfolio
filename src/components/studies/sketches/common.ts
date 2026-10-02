/*
  Study sketches (brief 9): small generative drawings, one per study, ported
  from design/src/studies-art.js one module each, unchanged in behaviour
  (tests/study-sketches.parity.test.ts replays the prototype and compares
  every canvas call). They illustrate a problem; they are never a result.
*/

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];

export type Sketch<S = unknown> = {
  init(): S;
  draw(ctx: Ctx, w: number, h: number, t: number, s: S): void;
  /* the frame shown under reduced motion */
  still?: number;
  /* a timeline or a chart over time: prefers a wide slot (brief 7.3a) */
  wide?: boolean;
  /* what the canvas shows, for its aria-label */
  alt: string;
};

/* The night tokens (--stone, --dust, --chalk-night) and their tints, as in the prototype. */
export const C = {
  stone: "#e8e6e1",
  dust: "#a19f9a",
  chalk: "#d46e54",
  faint: "rgba(232,230,225,0.10)",
  soft: "rgba(232,230,225,0.22)",
  mid: "rgba(232,230,225,0.45)",
  chalkSoft: "rgba(212,110,84,0.38)",
  well: "#15171a",
} as const;

/* next/font serves IBM Plex Mono under a hashed family name, so StudyPlate sets
   the resolved --mono stack here; the default is the prototype's string. */
let monoFamily = '"IBM Plex Mono", monospace';
export function setMonoFamily(family: string) {
  if (family.trim()) monoFamily = family;
}

/* mulberry32, as in the prototype */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* Box-Muller */
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const mono = (ctx: Ctx, px: number, color: string) => {
  ctx.font = `${px}px ${monoFamily}`;
  ctx.fillStyle = color;
};

export const diamond = (ctx: Ctx, x: number, y: number, r: number, fill: string | null, stroke?: string | null) => {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
};

export const line = (ctx: Ctx, pts: Pt[], color: string, width = 1, dash: number[] | null = null) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
};
