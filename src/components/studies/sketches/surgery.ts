import { C, gauss, line, mono, rng, type Sketch } from "./common";

/* S5: rooms and days, uncertain durations, overtime in chalk */
type Day = { room: number; d: number; ops: number[] };
type State = { plan: Day[]; r: () => number; noise: number[][]; at: number };

export const surgery: Sketch<State> = {
  alt: "Sketch: three operating rooms over five days with random surgery durations; overtime shown in red.",
  init() {
    const r = rng(505),
      plan: Day[] = [];
    for (let room = 0; room < 3; room++)
      for (let d = 0; d < 5; d++) {
        const ops: number[] = [];
        const n = 2 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) ops.push(0.22 + r() * 0.16);
        plan.push({ room, d, ops });
      }
    return { plan, r: rng(5050), noise: [], at: -9 };
  },
  draw(ctx, w, h, t, s) {
    if (t - s.at > 1.5) {
      s.noise = s.plan.map((p) => p.ops.map(() => Math.exp(gauss(s.r) * 0.25)));
      s.at = t;
    }
    const L = 30,
      R = w - 10,
      top = 30,
      rowH = (h - top - 12) / 3,
      dayW = (R - L) / 5;
    mono(ctx, 9.5, C.dust);
    for (let d = 0; d < 5; d++) ctx.fillText(["Mon", "Tue", "Wed", "Thu", "Fri"][d], L + d * dayW + 4, 16);
    for (let room = 0; room < 3; room++) ctx.fillText(`OR${room + 1}`, 2, top + room * rowH + rowH / 2 + 3);
    s.plan.forEach((p, idx) => {
      const x0 = L + p.d * dayW + 3,
        y = top + p.room * rowH + rowH * 0.25,
        hgt = rowH * 0.5,
        scale = (dayW - 10) / 1.15,
        end = x0 + scale;
      line(ctx, [[end, y - 4], [end, y + hgt + 4]], C.soft, 1, [2, 2]);
      let x = x0;
      p.ops.forEach((len, k) => {
        const real = len * s.noise[idx][k],
          wv = real * scale;
        ctx.fillStyle = C.mid;
        ctx.fillRect(x, y, Math.min(wv, Math.max(0, end - x)) - 1.5, hgt);
        if (x + wv > end) {
          const o0 = Math.max(x, end);
          ctx.fillStyle = C.chalk;
          ctx.fillRect(o0, y, x + wv - o0 - 1.5, hgt);
        }
        x += wv;
      });
    });
  },
};
