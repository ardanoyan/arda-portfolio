import { C, clamp, line, mono, rng, type Sketch } from "./common";

/* S12: workstations building pallets before each flight's cut-off */
type Flight = { cut: number; n: number };
type Block = { f: number; st: number; x: number; len: number };
type State = { flights: Flight[]; blocks: Block[]; T: number };

export const cargo: Sketch<State> = {
  alt: "Sketch: four workstations building pallets before the cut-off of each flight.",
  wide: true,
  still: 6,
  init() {
    // each flight's cargo arrives some time before its cut-off; pallets go to whichever station frees up first
    const r = rng(1212),
      flights: Flight[] = [],
      ws = [0.1, 0.1, 0.1, 0.1],
      jobs: { f: number; rel: number; len: number }[] = [],
      blocks: Block[] = [];
    for (let f = 0; f < 6; f++) flights.push({ cut: 1.9 + f * 1.45 + r() * 0.35, n: 2 + Math.floor(r() * 3) });
    flights.forEach((fl, f) => {
      for (let k = 0; k < fl.n; k++) jobs.push({ f, rel: fl.cut - 1.75 + r() * 0.5, len: 0.38 + r() * 0.3 });
    });
    jobs.sort((a, b) => flights[a.f].cut - flights[b.f].cut || a.rel - b.rel);
    for (const j of jobs) {
      let st = 0,
        best = Infinity;
      ws.forEach((free, i) => {
        const x = Math.max(free, j.rel);
        if (x < best - 1e-9 || (Math.abs(x - best) < 1e-9 && free < ws[st])) {
          best = x;
          st = i;
        }
      });
      blocks.push({ f: j.f, st, x: best, len: j.len });
      ws[st] = best + j.len + 0.05;
    }
    return { flights, blocks, T: Math.max(...flights.map((f) => f.cut)) + 0.35 };
  },
  draw(ctx, w, h, t, s) {
    const L = 24,
      R = w - 12,
      top = 30,
      rowH = (h - top - 14) / 4,
      X = (u: number) => L + (u / s.T) * (R - L);
    const now = ((t % 12) / 10) * s.T;
    const next = s.flights.findIndex((fl) => fl.cut >= now);
    mono(ctx, 9.5, C.dust);
    for (let i = 0; i < 4; i++) {
      ctx.fillText(`w${i + 1}`, 4, top + i * rowH + rowH / 2 + 3);
      line(ctx, [[L, top + (i + 1) * rowH], [R, top + (i + 1) * rowH]], C.faint);
    }
    s.flights.forEach((fl, f) => {
      const gone = fl.cut < now,
        hot = f === next;
      line(ctx, [[X(fl.cut), top - 8], [X(fl.cut), h - 8]], hot ? C.chalk : gone ? C.faint : C.soft, 1, [3, 3]);
      mono(ctx, 9.5, hot ? C.chalk : gone ? "rgba(161,159,154,0.5)" : C.dust);
      ctx.fillText(`F${f + 1}`, X(fl.cut) - 8, 16);
    });
    s.blocks.forEach((b) => {
      const y = top + b.st * rowH + rowH * 0.2,
        x0 = X(b.x),
        x1 = X(b.x + b.len),
        bh = rowH * 0.6,
        hot = b.f === next;
      const done = clamp((now - b.x) / b.len, 0, 1);
      ctx.fillStyle = C.well;
      ctx.fillRect(x0, y, x1 - x0, bh);
      if (done > 0) {
        ctx.fillStyle = hot ? "rgba(212,110,84,0.55)" : "rgba(232,230,225,0.28)";
        ctx.fillRect(x0, y, (x1 - x0) * done, bh);
      }
      ctx.strokeStyle = hot ? C.chalk : done >= 1 ? C.soft : C.mid;
      ctx.lineWidth = 1;
      ctx.strokeRect(x0 + 0.5, y + 0.5, x1 - x0 - 1, bh - 1);
    });
    if (now < s.T) line(ctx, [[X(now), top - 6], [X(now), h - 8]], C.mid, 1);
  },
};
