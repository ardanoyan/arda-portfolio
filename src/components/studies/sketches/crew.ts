import { C, diamond, line, mono, rng, type Sketch } from "./common";

/* S2: pairings across three days; pricing keeps adding one */
type State = { rows: [number, number][][] };

export const crew: Sketch<State> = {
  alt: "Sketch: crew pairings across three days, with pricing adding one new pairing at a time.",
  still: 5,
  init() {
    const r = rng(202),
      rows: [number, number][][] = [];
    for (let i = 0; i < 6; i++) {
      const legs: [number, number][] = [];
      for (let d = 0; d < 3; d++) {
        if (r() < 0.2 && d > 0) continue;
        let x = d + 0.08 + r() * 0.12;
        const nL = 2 + Math.floor(r() * 3);
        for (let k = 0; k < nL; k++) {
          const len = 0.07 + r() * 0.08;
          if (x + len > d + 0.9) break;
          legs.push([x, len]);
          x += len + 0.03 + r() * 0.06;
        }
      }
      rows.push(legs);
    }
    return { rows };
  },
  draw(ctx, w, h, t, s) {
    const L = 16,
      R = w - 14,
      top = 30,
      rowH = (h - top - 30) / s.rows.length;
    const X = (u: number) => L + (u / 3) * (R - L);
    mono(ctx, 9.5, C.dust);
    for (let d = 0; d < 3; d++) {
      line(ctx, [[X(d), top - 10], [X(d), h - 26]], C.faint);
      ctx.fillText(`day ${d + 1}`, X(d) + 4, 16);
    }
    // the master problem starts with a few pairings; pricing adds one column at a time, then the cycle restarts
    const n = s.rows.length,
      tick = Math.floor(t / 1.1) % (n + 1),
      shown = Math.min(n, 2 + tick),
      adding = tick >= 1 && 2 + tick <= n;
    s.rows.forEach((legs, i) => {
      const y = top + i * rowH + rowH / 2;
      if (i >= shown) {
        line(ctx, [[X(legs[0][0]), y], [X(legs[legs.length - 1][0] + legs[legs.length - 1][1]), y]], "rgba(232,230,225,0.07)", 1, [2, 4]);
        return;
      }
      const hot = adding && i === shown - 1;
      line(ctx, [[X(legs[0][0]), y], [X(legs[legs.length - 1][0] + legs[legs.length - 1][1]), y]], hot ? C.chalkSoft : C.faint);
      legs.forEach(([u, len]) => {
        ctx.fillStyle = hot ? C.chalk : C.mid;
        ctx.fillRect(X(u), y - 3.5, Math.max(2, X(u + len) - X(u)), 7);
      });
      diamond(ctx, X(legs[0][0]) - 6, y, 3, null, hot ? C.chalk : C.dust);
    });
    mono(ctx, 9.5, C.dust);
    ctx.fillText(`pairings in the master: ${shown}`, L, h - 8);
    if (adding) {
      mono(ctx, 9.5, C.chalk);
      ctx.fillText("+ priced in", R - 70, h - 8);
    }
  },
};
