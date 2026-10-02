import { C, line, mono, rng, type Pt, type Sketch } from "./common";

/* S6: a UCB bandit learns which heuristic to call */
type State = { seq: number[]; N: number; names: string[] };

export const bandit: Sketch<State> = {
  alt: "Sketch: a bandit spreads calls over five heuristics and shifts toward the one that pays off most often.",
  init() {
    const means = [0.3, 0.52, 0.4, 0.66, 0.24],
      r = rng(606),
      N = 720;
    const cnt = [0, 0, 0, 0, 0],
      sum = [0, 0, 0, 0, 0],
      seq: number[] = [];
    for (let k = 0; k < N; k++) {
      let a = k < 5 ? k : 0,
        best = -1;
      if (k >= 5)
        for (let i = 0; i < 5; i++) {
          const u = sum[i] / cnt[i] + Math.sqrt((2 * Math.log(k)) / cnt[i]);
          if (u > best) {
            best = u;
            a = i;
          }
        }
      const rew = r() < means[a] ? 1 : 0;
      cnt[a]++;
      sum[a] += rew;
      seq.push(a);
    }
    return { seq, N, names: ["fix", "rins", "lb", "cross", "mut"] };
  },
  draw(ctx, w, h, t, s) {
    const n = Math.max(5, Math.floor((t * 60) % (s.N + 120)));
    const m = Math.min(n, s.N),
      cnt = [0, 0, 0, 0, 0],
      share: number[] = [];
    for (let k = 0; k < m; k++) {
      cnt[s.seq[k]]++;
      if (k % 6 === 0) share.push(cnt[3] / (k + 1));
    }
    const L = 26,
      R = w - 22,
      base = h * 0.86,
      top = h * 0.5;
    const bw = (R - L) / 5;
    for (let i = 0; i < 5; i++) {
      const bh = (cnt[i] / m) * (base - top) * 1.15;
      const x0 = L + i * bw + bw * 0.22,
        x1 = bw * 0.56;
      if (i === 3) {
        ctx.fillStyle = C.chalk;
        ctx.fillRect(x0, base - bh, x1, bh);
      } else {
        ctx.strokeStyle = C.mid;
        ctx.lineWidth = 1;
        ctx.strokeRect(x0 + 0.5, base - bh + 0.5, x1 - 1, bh - 1);
      }
      mono(ctx, 9.5, i === 3 ? C.chalk : C.dust);
      ctx.fillText(s.names[i], x0, base + 14);
    }
    line(ctx, [[L, base], [R, base]], C.soft);
    // share of calls going to the best heuristic, over time
    const cTop = h * 0.12,
      cBot = h * 0.4;
    line(ctx, [[L, cBot], [R, cBot]], C.faint);
    const pts = share.map((v, i): Pt => [L + (i / (s.N / 6)) * (R - L), cBot - v * (cBot - cTop)]);
    if (pts.length > 1) line(ctx, pts, C.chalk, 1.3);
    mono(ctx, 10, C.dust);
    ctx.fillText(`share of calls to the best heuristic, ${m} calls`, L, cTop - 4);
  },
};
