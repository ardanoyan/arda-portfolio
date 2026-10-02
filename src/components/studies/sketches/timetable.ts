import { C, clamp, line, mono, type Pt, type Sketch } from "./common";

/* S1: a single-track line, trains meet only at stations */
type Train = { dir: number; t0: number; pos: number; pts: Pt[]; t: number };
type State = { trains: Train[]; S: number; T: number; meets: Pt[] };

export const timetable: Sketch<State> = {
  alt: "Sketch: a time-distance diagram of trains in both directions on a single-track line, meeting only at stations.",
  wide: true,
  still: 10,
  init() {
    const S = 6,
      run = 1,
      dwell = 0.15,
      trains: Train[] = [];
    for (let i = 0; i < 4; i++) trains.push({ dir: 1, t0: i * 2.6, pos: 0, pts: [], t: 0 });
    for (let i = 0; i < 4; i++) trains.push({ dir: -1, t0: 0.9 + i * 2.6, pos: S - 1, pts: [], t: 0 });
    const occ: [number, number][][] = new Array(S - 1).fill(null).map(() => []);
    trains.forEach((tr) => {
      tr.pts = [[tr.t0, tr.pos]];
      tr.t = tr.t0;
    });
    const free = (seg: number, a: number, b: number) => occ[seg].every(([x, y]) => b <= x || a >= y);
    let active = true,
      guard = 0;
    while (active && guard++ < 400) {
      active = false;
      trains.sort((p, q) => p.t - q.t);
      for (const tr of trains) {
        const nxt = tr.pos + tr.dir;
        if (nxt < 0 || nxt > S - 1) continue;
        active = true;
        const seg = Math.min(tr.pos, nxt);
        let dep = tr.t + dwell;
        while (!free(seg, dep, dep + run)) dep += 0.05;
        if (dep > tr.t + dwell) tr.pts.push([dep, tr.pos]);
        else tr.pts.push([tr.t + dwell, tr.pos]);
        occ[seg].push([dep, dep + run]);
        tr.t = dep + run;
        tr.pos = nxt;
        tr.pts.push([tr.t, tr.pos]);
        break;
      }
    }
    const T = Math.max(...trains.map((tr) => tr.t)) + 0.3;
    const posAt = (tr: Train, u: number) => {
      const p = tr.pts;
      for (let i = 1; i < p.length; i++)
        if (u <= p[i][0]) {
          const [u0, s0] = p[i - 1],
            [u1, s1] = p[i];
          return s0 + (s1 - s0) * ((u - u0) / (u1 - u0 || 1));
        }
      return p[p.length - 1][1];
    };
    const meets: Pt[] = [];
    trains
      .filter((a) => a.dir > 0)
      .forEach((a) =>
        trains
          .filter((b) => b.dir < 0)
          .forEach((b) => {
            const lo = Math.max(a.pts[0][0], b.pts[0][0]),
              hi = Math.min(a.pts[a.pts.length - 1][0], b.pts[b.pts.length - 1][0]);
            if (hi <= lo || posAt(a, lo) - posAt(b, lo) >= 0) return;
            for (let u = lo; u <= hi; u += 0.01)
              if (posAt(a, u) - posAt(b, u) >= -1e-6) {
                meets.push([u, Math.round(posAt(a, u))]);
                break;
              }
          }),
      );
    return { trains, S, T, meets };
  },
  draw(ctx, w, h, t, s) {
    const L = 26,
      R = w - 12,
      top = 14,
      bot = h - 22;
    const X = (u: number) => L + (u / s.T) * (R - L),
      Y = (st: number) => bot - (st / (s.S - 1)) * (bot - top);
    mono(ctx, 9.5, C.dust);
    for (let i = 0; i < s.S; i++) {
      line(ctx, [[L, Y(i)], [R, Y(i)]], C.faint);
      ctx.fillText("ABCDEF"[i], 8, Y(i) + 3);
    }
    const now = ((t % 11) / 9) * s.T;
    // the finished timetable, faint; the clock draws it in
    for (const tr of s.trains) line(ctx, tr.pts.map(([u, st]): Pt => [X(u), Y(st)]), "rgba(232,230,225,0.08)", 1);
    for (const tr of s.trains) {
      const pts: Pt[] = [];
      for (let i = 0; i < tr.pts.length; i++) {
        const [u, st] = tr.pts[i];
        if (u <= now) pts.push([X(u), Y(st)]);
        else {
          const [u0, s0] = tr.pts[i - 1] || tr.pts[0];
          const f = clamp((now - u0) / (u - u0 || 1), 0, 1);
          if (i > 0) pts.push([X(u0 + (u - u0) * f), Y(s0 + (st - s0) * f)]);
          break;
        }
      }
      if (pts.length > 1) line(ctx, pts, tr.dir > 0 ? C.stone : C.chalk, 1.3);
    }
    // where two trains cross: always at a station, never on the single track
    for (const [u, st] of s.meets)
      if (u <= now) {
        ctx.strokeStyle = C.mid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(X(u), Y(st), 4, 0, 7);
        ctx.stroke();
      }
    if (now < s.T) line(ctx, [[X(now), top - 4], [X(now), bot + 4]], C.soft, 1, [2, 3]);
    mono(ctx, 9.5, C.dust);
    ctx.fillText("time", R - 26, h - 6);
    if (w > 520) {
      mono(ctx, 9.5, C.dust);
      ctx.fillText("trains cross only at stations", L + 8, h - 6);
    }
  },
};
