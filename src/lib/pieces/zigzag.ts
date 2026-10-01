/*
  Zigzag: Frank-Wolfe on a heptagon (brief section 9).
  Pure functions, no DOM. Ported line for line from concept.html `run()`.

  Objective f(x) = 1/2 ||x - t||^2 over the convex hull of the heptagon.
  Only the gradient and the Frank-Wolfe gap are needed; the quadratic makes
  the line search closed-form. t is never clamped, so a target outside the
  polygon converges to its projection and the gap stays positive.
*/

export type Vec = [number, number];

/* Deterministic heptagon in model units. No randomness, no seed. */
export const VERTICES: Vec[] = Array.from({ length: 7 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 7) * Math.PI * 2 + (i % 2 ? 0.12 : -0.08);
  const r = 0.62 + ((i * 37) % 11) / 60;
  return [Math.cos(a) * r * 1.18, Math.sin(a) * r];
});

export const ITERATIONS = 40;

export type RunResult = {
  /* every iterate, starting at vertex 0 */
  path: Vec[];
  /* Frank-Wolfe gap measured at the iteration the loop exited */
  gap: number;
  /* the last oracle answer: FW vertex, or the away vertex on an away step */
  lastV: number;
  /* final barycentric weights over VERTICES (the active set) */
  weights: Map<number, number>;
};

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];

export function run(
  target: Vec,
  away: boolean,
  V: Vec[] = VERTICES,
  K: number = ITERATIONS,
): RunResult {
  const grad = (x: Vec): Vec => [x[0] - target[0], x[1] - target[1]];

  let x: Vec = [V[0][0], V[0][1]];
  const S = new Map<number, number>([[0, 1]]);
  const path: Vec[] = [[x[0], x[1]]];
  let gap = 0;
  let lastV = 0;

  for (let k = 0; k < K; k++) {
    const gr = grad(x);

    /* linear minimization oracle over the vertex list; ties go to the lowest index */
    let s = 0;
    let best = Infinity;
    V.forEach((v, i) => {
      const q = dot(gr, v);
      if (q < best) {
        best = q;
        s = i;
      }
    });
    const dFW: Vec = [V[s][0] - x[0], V[s][1] - x[1]];
    gap = -dot(gr, dFW);
    if (gap < 1e-12) break;

    let d = dFW;
    let gmax = 1;
    let isAway = false;
    let a = -1;
    if (away) {
      let worst = -Infinity;
      for (const [i] of S) {
        const q = dot(gr, V[i]);
        if (q > worst) {
          worst = q;
          a = i;
        }
      }
      const dA: Vec = [x[0] - V[a][0], x[1] - V[a][1]];
      const wa = S.get(a) ?? 0;
      if (-dot(gr, dA) > gap && wa < 1 - 1e-12) {
        d = dA;
        gmax = wa / (1 - wa);
        isAway = true;
      }
    }

    const dd = dot(d, d);
    if (dd < 1e-16) break;
    /* exact line search for the quadratic, clamped to [0, gmax] */
    const gam = Math.max(0, Math.min(gmax, -dot(gr, d) / dd));
    x = [x[0] + gam * d[0], x[1] + gam * d[1]];

    if (!isAway) {
      for (const [i, w] of S) S.set(i, w * (1 - gam));
      S.set(s, (S.get(s) ?? 0) + gam);
      if (gam >= 1 - 1e-12) {
        S.clear();
        S.set(s, 1);
      }
    } else {
      for (const [i, w] of S) S.set(i, w * (1 + gam));
      S.set(a, (S.get(a) ?? 0) - gam);
      /* drop step: the away vertex leaves the active set */
      if (gam >= gmax - 1e-12) S.delete(a);
    }
    for (const [i, w] of S) if (w < 1e-14) S.delete(i);

    path.push([x[0], x[1]]);
    lastV = isAway ? a : s;
  }

  return { path, gap, lastV, weights: S };
}

/* Idle target: a Lissajous drift that crosses the boundary. */
export function driftTarget(seconds: number): Vec {
  return [
    Math.cos(seconds * 0.31) * 1.05,
    Math.sin(seconds * 0.47) * 0.62 - 0.05,
  ];
}

/* "40 steps · gap 3.1e-3", or "< 1e-6" once converged. */
export function readout(r: RunResult): string {
  const g = r.gap < 1e-6 ? "< 1e-6" : r.gap.toExponential(1);
  return `${r.path.length - 1} steps · gap ${g}`;
}

/*
  Still target for reduced motion. The prototype froze its drift at t = 0,
  which lands past a corner: Frank-Wolfe then reaches that vertex in two
  steps and no zigzag is visible. Zigzagging needs the optimum in the middle
  of a face, so the still target sits just outside the middle of edge 1 to 2.
*/
export const STILL_TARGET: Vec = (() => {
  const [a, b] = [VERTICES[1], VERTICES[2]];
  const mid: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n: Vec = [b[1] - a[1], -(b[0] - a[0])];
  const L = Math.hypot(n[0], n[1]);
  return [mid[0] + (n[0] / L) * 0.3, mid[1] + (n[1] / L) * 0.3];
})();
