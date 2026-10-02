import { C, clamp, gauss, mono, rng, type Sketch } from "./common";

/* S4: half the weights removed, the rest repaired */
type State = { v: number[]; d: number[]; cuts: Record<number, number> };

export const pruning: Sketch<State> = {
  alt: "Sketch: a grid of weights in which half are removed and the rest are adjusted.",
  init() {
    const r = rng(404),
      v: number[] = [];
    for (let i = 0; i < 320; i++) v.push(Math.abs(gauss(r)));
    return { v, d: v.map(() => gauss(r) * 0.18), cuts: {} };
  },
  draw(ctx, w, h, t, s) {
    // about 160 weights, laid out to fit the plate's shape; the median magnitude is the pruning threshold
    const aw = w - 30,
      ah = h - 46,
      cols = clamp(Math.round(Math.sqrt((160 * aw) / ah)), 8, 26),
      rows = clamp(Math.round(160 / cols), 5, 12),
      N = cols * rows;
    const cell = Math.min(aw / cols, ah / rows),
      ox = (w - cols * cell) / 2,
      oy = 26;
    if (!s.cuts[N]) s.cuts[N] = s.v.slice(0, N).sort((a, b) => a - b)[Math.floor(N / 2)];
    const cut = s.cuts[N];
    const ph = t % 7,
      pruned = ph > 2,
      repair = clamp((ph - 3.6) / 1.4, 0, 1);
    s.v.slice(0, N).forEach((m, i) => {
      const x = ox + (i % cols) * cell,
        y = oy + ((i / cols) | 0) * cell;
      if (pruned && m < cut) {
        ctx.strokeStyle = C.faint;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
        return;
      }
      const a = clamp(0.15 + 0.32 * m + repair * s.d[i], 0.08, 0.95);
      ctx.fillStyle = repair > 0 && pruned ? `rgba(212,110,84,${a})` : `rgba(232,230,225,${a})`;
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    });
    mono(ctx, 10, pruned ? C.chalk : C.dust);
    ctx.fillText(!pruned ? "dense weights" : repair > 0 ? "local repair of what is left" : "50% of weights removed", ox, 16);
  },
};
