import { C, gauss, line, mono, rng, type Pt, type Sketch } from "./common";

/* S9: net flow around a ring of clusters */
type State = {
  dots: { c: number; a: number; rr: number }[];
  parts: { a0: number; sp: number; back: boolean; rr: number }[];
};

export const markov: Sketch<State> = {
  alt: "Sketch: three clusters of states on a ring, with particles flowing mostly one way round.",
  init() {
    const r = rng(909),
      dots: State["dots"] = [],
      parts: State["parts"] = [];
    for (let c = 0; c < 3; c++) for (let k = 0; k < 16; k++) dots.push({ c, a: gauss(r) * 0.28, rr: gauss(r) * 0.06 });
    for (let k = 0; k < 26; k++) parts.push({ a0: r() * Math.PI * 2, sp: 0.35 + r() * 0.3, back: r() < 0.22, rr: gauss(r) * 0.04 });
    return { dots, parts };
  },
  draw(ctx, w, h, t, s) {
    const cx = w / 2,
      cy = h / 2 + 4,
      R = Math.min(w, h) * 0.32;
    const P = (a: number, rr = 0): Pt => [cx + Math.cos(a) * R * (1 + rr), cy + Math.sin(a) * R * (1 + rr)];
    for (let c = 0; c < 3; c++) {
      const a0 = -Math.PI / 2 + (c * 2 * Math.PI) / 3 + 0.35,
        a1 = a0 + (2 * Math.PI) / 3 - 0.7;
      const pts: Pt[] = [];
      for (let u = 0; u <= 1; u += 0.05) pts.push(P(a0 + (a1 - a0) * u, 0.18));
      line(ctx, pts, C.chalkSoft, 1.4);
      const [hx, hy] = pts[pts.length - 1],
        [px, py] = pts[pts.length - 3],
        ang = Math.atan2(hy - py, hx - px);
      ctx.fillStyle = C.chalk;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx - 7 * Math.cos(ang - 0.4), hy - 7 * Math.sin(ang - 0.4));
      ctx.lineTo(hx - 7 * Math.cos(ang + 0.4), hy - 7 * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
      const ins: Pt[] = [];
      for (let u = 0; u <= 1; u += 0.05) ins.push(P(a1 - (a1 - a0) * u, -0.2));
      line(ctx, ins, C.faint, 1, [2, 4]);
    }
    s.dots.forEach((d) => {
      const a = -Math.PI / 2 + (d.c * 2 * Math.PI) / 3 + d.a;
      const [x, y] = P(a, d.rr);
      ctx.fillStyle = C.mid;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, 7);
      ctx.fill();
    });
    s.parts.forEach((p) => {
      const a = p.a0 + (p.back ? -1 : 1) * p.sp * t;
      const [x, y] = P(a, p.rr);
      ctx.fillStyle = p.back ? C.dust : C.chalk;
      ctx.beginPath();
      ctx.arc(x, y, p.back ? 1.6 : 2.2, 0, 7);
      ctx.fill();
    });
    mono(ctx, 9.5, C.dust);
    ctx.fillText("three clusters, net flow one way round", 12, 16);
  },
};
