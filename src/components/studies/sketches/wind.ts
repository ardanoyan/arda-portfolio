import { C, diamond, line, mono, type Pt, type Sketch } from "./common";

/* S3: a wind field and the time-optimal route through it */
type State = { ph: number; path: Pt[]; at: number };

function W(x: number, y: number, ph: number): Pt {
  const v = [
    [0.32 + 0.04 * Math.sin(ph), 0.42, 1.4],
    [0.68 + 0.04 * Math.cos(ph * 0.8), 0.6, -1.1],
  ];
  let u = 0.55 * Math.exp(-Math.pow((y - 0.3) / 0.12, 2)),
    w = 0;
  for (const [cx, cy, s] of v) {
    const dx = x - cx,
      dy = y - cy,
      r2 = dx * dx + dy * dy + 0.01;
    const f = ((s * 0.06) / r2) * Math.exp(-r2 / 0.08);
    u += -dy * f;
    w += dx * f;
  }
  return [u, w];
}

/* Dijkstra on a 30 x 18 grid, edge cost = length over wind-adjusted ground speed */
function route(ph: number): Pt[] {
  const nx = 30,
    ny = 18,
    N = nx * ny,
    id = (i: number, j: number) => j * nx + i,
    dist = new Array<number>(N).fill(Infinity),
    prev = new Array<number>(N).fill(-1),
    done = new Array<boolean>(N).fill(false);
  const src = id(2, 11),
    dst = id(27, 6);
  dist[src] = 0;
  for (;;) {
    let u = -1;
    for (let k = 0; k < N; k++) if (!done[k] && (u < 0 || dist[k] < dist[u])) u = k;
    if (u < 0 || u === dst) break;
    done[u] = true;
    const ui = u % nx,
      uj = (u / nx) | 0;
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const vi = ui + di,
          vj = uj + dj;
        if (vi < 0 || vj < 0 || vi >= nx || vj >= ny) continue;
        const x0 = ui / (nx - 1),
          y0 = uj / (ny - 1),
          x1 = vi / (nx - 1),
          y1 = vj / (ny - 1),
          len = Math.hypot(x1 - x0, (y1 - y0) * 0.66);
        const [wu, ww] = W((x0 + x1) / 2, (y0 + y1) / 2, ph),
          gs = Math.max(0.15, 1 + (wu * (x1 - x0) + ww * (y1 - y0) * 0.66) / len);
        const c = dist[u] + len / gs,
          v = id(vi, vj);
        if (c < dist[v]) {
          dist[v] = c;
          prev[v] = u;
        }
      }
  }
  const path: Pt[] = [];
  for (let v = dst; v >= 0; v = prev[v]) path.unshift([(v % nx) / (nx - 1), ((v / nx) | 0) / (ny - 1)]);
  return path;
}

export const wind: Sketch<State> = {
  alt: "Sketch: a wind field and a route that bends with it, next to the straight line.",
  init() {
    return { ph: 0, path: route(0), at: 0 };
  },
  draw(ctx, w, h, t, s) {
    const ph = t * 0.15;
    if (t - s.at > 1.2) {
      s.path = route(ph);
      s.at = t;
    }
    const X = (p: Pt): Pt => [14 + p[0] * (w - 28), 12 + p[1] * (h - 24)];
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 9; j++) {
        const x = (i + 0.5) / 16,
          y = (j + 0.5) / 9,
          [u, v] = W(x, y, ph),
          [px, py] = X([x, y]),
          m = Math.hypot(u, v),
          k = 26 * Math.min(m, 0.9);
        if (m < 0.02) continue;
        const dx = (u / m) * k,
          dy = (v / m) * k * 0.66,
          col = m > 0.3 ? C.mid : C.soft;
        line(ctx, [[px - dx / 2, py - dy / 2], [px + dx / 2, py + dy / 2]], col);
        ctx.fillStyle = col;
        ctx.fillRect(px + dx / 2 - 1.2, py + dy / 2 - 1.2, 2.4, 2.4);
      }
    const A = X([2 / 29, 11 / 17]),
      B = X([27 / 29, 6 / 17]);
    line(ctx, [A, B], C.dust, 1, [4, 4]);
    line(ctx, s.path.map(X), C.chalk, 1.6);
    diamond(ctx, A[0], A[1], 5, C.stone);
    diamond(ctx, B[0], B[1], 5, C.stone);
    mono(ctx, 9.5, C.dust);
    ctx.fillText("straight", (A[0] + B[0]) / 2 - 20, (A[1] + B[1]) / 2 + 16);
    mono(ctx, 9.5, C.chalk);
    ctx.fillText("with the wind", 16, 18);
  },
};
