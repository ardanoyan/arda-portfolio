import { C, gauss, line, mono, rng, type Sketch } from "./common";

/* S10: wall time flips the verdict, counted work does not */
type State = { za: number[]; zb: number[] };

export const abtest: Sketch<State> = {
  alt: "Sketch: two solver settings timed again and again on a loaded machine. Wall time keeps changing which one looks faster; counted work gives the same answer every run.",
  wide: true,
  init() {
    const r = rng(1010);
    const za: number[] = [];
    const zb: number[] = [];
    for (let i = 0; i < 2000; i++) {
      za.push(gauss(r));
      zb.push(gauss(r));
    }
    return { za, zb };
  },
  draw(ctx, w, h, t, s) {
    const L = 22,
      R = w - 22,
      x = (v: number) => L + ((v - 0.7) / 0.6) * (R - L);
    const rowA = h * 0.34,
      rowB = h * 0.54,
      rowW = h * 0.8;
    const n = Math.floor(t / 0.32);
    const load = (k: number) => 0.025 + 0.085 * (0.5 + 0.5 * Math.sin(k * 0.11));
    mono(ctx, 10, C.dust);
    ctx.fillText("A", 8, rowA + 3);
    ctx.fillText("B", 8, rowB + 3);
    ctx.fillText("work", 8, rowW - 12);
    line(ctx, [[L, rowA], [R, rowA]], C.faint);
    line(ctx, [[L, rowB], [R, rowB]], C.faint);
    line(ctx, [[L, rowW], [R, rowW]], C.faint);
    let flips = 0,
      last: string | null = null,
      verdict = "B";
    const K = 22;
    for (let j = Math.max(0, n - K); j <= n; j++) {
      const k = j % 2000,
        sd = load(j);
      const a = 1 + sd * s.za[k],
        b = 0.965 + sd * s.zb[k];
      const age = (n - j) / K,
        alpha = 1 - age * 0.85;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = C.stone;
      ctx.beginPath();
      ctx.arc(x(a), rowA, 2.6, 0, 7);
      ctx.fill();
      ctx.fillStyle = C.chalk;
      ctx.beginPath();
      ctx.arc(x(b), rowB, 2.6, 0, 7);
      ctx.fill();
      if (j === n) {
        line(ctx, [[x(a), rowA + 5], [x(b), rowB - 5]], C.soft, 1, [2, 3]);
        verdict = a < b ? "A" : "B";
      }
      const v = a < b ? "A" : "B";
      if (last && v !== last) flips++;
      last = v;
    }
    ctx.globalAlpha = 1;
    // counted work: the same number every run
    ctx.fillStyle = C.stone;
    ctx.fillRect(x(1) - 1, rowW - 8, 2, 16);
    ctx.fillStyle = C.chalk;
    ctx.fillRect(x(0.965) - 1, rowW - 8, 2, 16);
    mono(ctx, 10, verdict === "A" ? C.stone : C.chalk);
    ctx.fillText(`wall time says ${verdict} is faster`, L, h * 0.14);
    mono(ctx, 10, C.dust);
    ctx.fillText(`${flips} flips in the last ${K} runs`, L, h * 0.14 + 15);
    mono(ctx, 10, C.chalk);
    ctx.fillText("work says B, every run", R - 150, rowW + 22);
  },
};
