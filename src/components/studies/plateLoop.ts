/*
  One loop for every study plate (brief 7.3a, Motion): device-pixel-ratio
  sizing, a shared 30 fps clock, drawing only the plates in view, nothing
  while the tab is hidden, and each sketch's still frame under reduced
  motion. Ported from StudyArt.mount in design/src/studies-art.js; the clock
  starts when the first plate registers, as the prototype's starts on mount.
*/

import { token } from "@/lib/canvas";
import { setMonoFamily, type Sketch } from "./sketches/common";

type Plate = {
  canvas: HTMLCanvasElement;
  sketch: Sketch<unknown>;
  state: unknown;
  visible: boolean;
  w: number;
  h: number;
};

const FRAME_MS = 33;
const plates = new Set<Plate>();
let t0 = -1;
let last = 0;
let raf = 0;
let reduce = false;
let io: IntersectionObserver | null = null;
let ro: ResizeObserver | null = null;

const now = () => (performance.now() - t0) / 1000;
const stillOf = (p: Plate) => p.sketch.still ?? 5.9;

function paint(p: Plate, t: number) {
  if (p.w < 1 || p.h < 1) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bw = Math.round(p.w * dpr);
  const bh = Math.round(p.h * dpr);
  if (p.canvas.width !== bw || p.canvas.height !== bh) {
    p.canvas.width = bw;
    p.canvas.height = bh;
  }
  const ctx = p.canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, p.w, p.h);
  p.sketch.draw(ctx, p.w, p.h, t, p.state);
}

function loop(time: number) {
  raf = 0;
  if (time - last >= FRAME_MS) {
    last = time;
    const t = now();
    for (const p of plates) if (p.visible) paint(p, t);
  }
  schedule();
}

function schedule() {
  if (raf || reduce || document.hidden) return;
  for (const p of plates) if (p.visible) {
    raf = requestAnimationFrame(loop);
    return;
  }
}

const onVisibility = () => schedule();

function find(el: Element) {
  for (const p of plates) if (p.canvas === el) return p;
  return null;
}

function setup() {
  t0 = performance.now();
  reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setMonoFamily(token("--mono", ""));
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const p = find(e.target);
        if (p) p.visible = e.isIntersecting;
      }
      schedule();
    },
    { rootMargin: "80px" },
  );
  ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const p = find(e.target);
      if (!p) continue;
      p.w = Math.max(1, Math.round(e.contentRect.width));
      p.h = Math.max(1, Math.round(e.contentRect.height));
      /* a resize clears the canvas, so draw at once instead of waiting a frame */
      paint(p, reduce ? stillOf(p) : now());
    }
  });
  document.addEventListener("visibilitychange", onVisibility);
}

function teardown() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  io?.disconnect();
  ro?.disconnect();
  io = ro = null;
  document.removeEventListener("visibilitychange", onVisibility);
  t0 = -1;
}

/** Starts drawing a sketch on a canvas; returns the cleanup. */
export function registerPlate(canvas: HTMLCanvasElement, sketch: Sketch<unknown>): () => void {
  if (!plates.size) setup();
  const r = canvas.getBoundingClientRect();
  const p: Plate = {
    canvas,
    sketch,
    state: sketch.init(),
    visible: false,
    w: Math.max(1, Math.round(r.width)),
    h: Math.max(1, Math.round(r.height)),
  };
  plates.add(p);
  io!.observe(canvas);
  ro!.observe(canvas);
  paint(p, reduce ? stillOf(p) : 0);
  return () => {
    plates.delete(p);
    io?.unobserve(canvas);
    ro?.unobserve(canvas);
    if (!plates.size) teardown();
  };
}
