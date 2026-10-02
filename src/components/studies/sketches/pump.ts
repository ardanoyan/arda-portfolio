import { C, clamp, diamond, line, mono, type Pt, type Sketch } from "./common";

/* S11: feasibility pump, alternating rounding and projection */
type Step = { from: Pt; round: Pt; ok: boolean; proj?: Pt };
type State = { poly: Pt[]; steps: Step[] };

export const pump: Sketch<State> = {
  alt: "Sketch: a feasibility pump that rounds a point, projects it back onto the feasible region and repeats until the rounded point is feasible.",
  init() {
    // a thin slanted region with only two integer points, so the first rounding misses
    const poly: Pt[] = [
      [5.09, 3.43],
      [3.09, 2.14],
      [1.43, 0.67],
      [3.44, 1.77],
    ];
    const inside = (p: Pt) =>
      poly.every((a, i) => {
        const b = poly[(i + 1) % poly.length];
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9;
      });
    const project = (p: Pt): Pt => {
      if (inside(p)) return p;
      let best: Pt | null = null,
        bd = Infinity;
      poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length],
          dx = b[0] - a[0],
          dy = b[1] - a[1];
        const u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1),
          q: Pt = [a[0] + u * dx, a[1] + u * dy],
          dd = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      });
      return best!;
    };
    const steps: Step[] = [];
    let x: Pt = [5.09, 3.43];
    let prevR: Pt | null = null;
    for (let it = 0; it < 8; it++) {
      const rd: Pt = [Math.round(x[0]), Math.round(x[1])];
      if (prevR && rd[0] === prevR[0] && rd[1] === prevR[1]) {
        const fx = Math.abs(x[0] - rd[0]),
          fy = Math.abs(x[1] - rd[1]);
        if (fx > fy) rd[0] += x[0] > rd[0] ? 1 : -1;
        else rd[1] += x[1] > rd[1] ? 1 : -1;
      }
      steps.push({ from: x, round: rd, ok: inside(rd) });
      if (inside(rd)) break;
      prevR = rd;
      x = project(rd);
      steps[steps.length - 1].proj = x;
    }
    return { poly, steps };
  },
  draw(ctx, w, h, t, s) {
    const sc = Math.min((w - 40) / 6, (h - 46) / 4.4),
      ox = (w - 6 * sc) / 2,
      oy = h - 24;
    const X = (p: Pt): Pt => [ox + p[0] * sc, oy - p[1] * sc];
    for (let i = 0; i <= 6; i++)
      for (let j = 0; j <= 4; j++) {
        const [x, y] = X([i, j]);
        ctx.fillStyle = C.soft;
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, 7);
        ctx.fill();
      }
    ctx.beginPath();
    s.poly.forEach((p, i) => {
      const [x, y] = X(p);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(232,230,225,0.06)";
    ctx.fill();
    ctx.strokeStyle = C.stone;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const k = clamp((t % 8) / 5, 0, 1) * s.steps.length * 2;
    s.steps.forEach((st, i) => {
      const f1 = clamp(k - i * 2, 0, 1),
        f2 = clamp(k - i * 2 - 1, 0, 1);
      const A = X(st.from),
        B = X(st.round);
      if (i === 0) {
        ctx.fillStyle = C.stone;
        ctx.beginPath();
        ctx.arc(A[0], A[1], 3, 0, 7);
        ctx.fill();
      }
      if (f1 > 0) {
        line(ctx, [A, [A[0] + (B[0] - A[0]) * f1, A[1] + (B[1] - A[1]) * f1]], C.chalk, 1.2, [3, 3]);
        if (f1 >= 1) diamond(ctx, B[0], B[1], st.ok ? 6 : 4.5, st.ok ? C.chalk : null, C.chalk);
      }
      if (st.proj && f2 > 0) {
        const Pp = X(st.proj);
        line(ctx, [B, [B[0] + (Pp[0] - B[0]) * f2, B[1] + (Pp[1] - B[1]) * f2]], C.stone, 1.1);
        if (f2 >= 1) {
          ctx.strokeStyle = C.stone;
          ctx.beginPath();
          ctx.arc(Pp[0], Pp[1], 3, 0, 7);
          ctx.stroke();
        }
      }
      if (st.ok && f1 >= 1) {
        mono(ctx, 10, C.chalk);
        ctx.fillText("feasible", B[0] - 64, B[1] - 8);
      }
    });
    {
      const A = X(s.steps[0].from);
      mono(ctx, 10, C.dust);
      ctx.fillText("LP optimum", A[0] - 84, A[1] - 6);
    }
    mono(ctx, 10, C.dust);
    ctx.fillText("round, then project back", 14, 16);
  },
};
