import { describe, expect, it } from "vitest";
import {
  ITERATIONS,
  STILL_TARGET,
  VERTICES,
  driftTarget,
  readout,
  run,
  type Vec,
} from "@/lib/pieces/zigzag";

/* Exact vertices extracted from concept.html, rounded to 5 decimals. */
const PROTOTYPE: Vec[] = [
  [-0.05847, -0.61802],
  [0.68941, -0.36078],
  [0.87968, 0.1084],
  [0.24259, 0.60256],
  [-0.29919, 0.65604],
  [-0.90365, 0.08024],
  [-0.63922, -0.36522],
];

const cross = (o: Vec, a: Vec, b: Vec) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/* The heptagon turns counter-clockwise in model coordinates. */
const insideHull = (p: Vec) =>
  VERTICES.every((a, i) => cross(a, VERTICES[(i + 1) % 7], p) >= -1e-9);

const targets: Vec[] = [
  [0, 0],
  [0.3, -0.1],
  [-0.4, 0.3],
  [0.6, 0.0],
  ...Array.from({ length: 24 }, (_, i) => driftTarget(i * 0.7)),
];

describe("zigzag heptagon", () => {
  it("matches the prototype's vertices", () => {
    VERTICES.forEach((v, i) => {
      expect(v[0]).toBeCloseTo(PROTOTYPE[i][0], 5);
      expect(v[1]).toBeCloseTo(PROTOTYPE[i][1], 5);
    });
  });

  it("is convex, which Frank-Wolfe on its vertices requires", () => {
    for (let i = 0; i < 7; i++)
      expect(cross(VERTICES[i], VERTICES[(i + 1) % 7], VERTICES[(i + 2) % 7]))
        .toBeGreaterThan(0);
  });
});

describe.each([false, true])("Frank-Wolfe, away steps %s", (away) => {
  it("never runs more than 40 iterations", () => {
    for (const t of targets)
      expect(run(t, away).path.length).toBeLessThanOrEqual(ITERATIONS + 1);
  });

  it("keeps every iterate feasible", () => {
    for (const t of targets)
      for (const x of run(t, away).path) expect(insideHull(x)).toBe(true);
  });

  it("keeps a valid active set that reconstructs the iterate", () => {
    for (const t of targets) {
      const r = run(t, away);
      const ws = [...r.weights.values()];
      ws.forEach((w) => expect(w).toBeGreaterThanOrEqual(-1e-12));
      expect(ws.reduce((s, w) => s + w, 0)).toBeCloseTo(1, 9);
      const x = r.path[r.path.length - 1];
      let bx = 0;
      let by = 0;
      for (const [i, w] of r.weights) {
        bx += w * VERTICES[i][0];
        by += w * VERTICES[i][1];
      }
      expect(bx).toBeCloseTo(x[0], 9);
      expect(by).toBeCloseTo(x[1], 9);
    }
  });

  it("never increases the objective", () => {
    for (const t of targets) {
      const f = (x: Vec) => ((x[0] - t[0]) ** 2 + (x[1] - t[1]) ** 2) / 2;
      const p = run(t, away).path;
      for (let k = 1; k < p.length; k++)
        expect(f(p[k])).toBeLessThanOrEqual(f(p[k - 1]) + 1e-12);
    }
  });

  it("reaches an interior target", () => {
    const t: Vec = [0.1, 0.05];
    const x = run(t, away).path.at(-1)!;
    expect(Math.hypot(x[0] - t[0], x[1] - t[1])).toBeLessThan(0.05);
  });
});

describe("the claim on the plate", () => {
  /*
    "Plain steps zigzag along the boundary. Away steps drop the wrong corner
    and walk straight in." The classic case is an optimum on a face, where
    plain Frank-Wolfe converges sublinearly and away steps converge fast.
  */
  it("away steps beat plain steps when the optimum lies on a face", () => {
    const plain = run(STILL_TARGET, false).gap;
    const awayGap = run(STILL_TARGET, true).gap;
    expect(awayGap).toBeLessThan(plain);
  });

  it("the reduced-motion still actually zigzags", () => {
    /* plain FW at the still target must bounce, not converge in a step */
    const r = run(STILL_TARGET, false);
    expect(r.path.length - 1).toBeGreaterThan(10);
    expect(r.gap).toBeGreaterThan(1e-6);
    /* and it bounces between the two endpoints of the face */
    const ends = new Set<number>();
    for (let k = 4; k <= 12; k++) ends.add(run(STILL_TARGET, false, VERTICES, k).lastV);
    expect([...ends].sort()).toEqual([1, 2]);
  });

  it("the old frozen drift target converges at a corner, no zigzag", () => {
    /* documents why the prototype's t = 0 still frame was replaced */
    const r = run(driftTarget(0), false);
    expect(r.path.length - 1).toBeLessThanOrEqual(3);
  });

  it("formats the readout like the prototype", () => {
    expect(readout(run([0, 0], true))).toMatch(
      /^\d+ steps · gap (< 1e-6|\d\.\de[+-]\d+)$/,
    );
  });
});
