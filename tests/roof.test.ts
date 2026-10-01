import { describe, expect, it } from "vitest";
import {
  CLEARANCE,
  MOD,
  SETBACK,
  insideConvex,
  kWp,
  makeRoof,
  place,
  rand,
  search,
  settledReadout,
  sweepReadout,
  trials,
  type Pt,
} from "@/lib/pieces/roof";

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 3);

/* distance from point p to the infinite line through a and b */
const lineDist = (p: Pt, a: Pt, b: Pt) =>
  Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) /
  Math.hypot(b[0] - a[0], b[1] - a[1]);

describe("rand", () => {
  it("is deterministic and stays in [0, 1)", () => {
    const a = rand(42);
    const b = rand(42);
    for (let i = 0; i < 1000; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe.each(SEEDS)("roof seed %i", (seed) => {
  const R = makeRoof(seed);

  it("reproduces the same roof for the same seed", () => {
    expect(makeRoof(seed)).toEqual(R);
  });

  it("keeps the eave and depth in range", () => {
    expect(R.W).toBeGreaterThanOrEqual(10.5);
    expect(R.W).toBeLessThanOrEqual(14);
    expect(R.D).toBeGreaterThanOrEqual(5.6);
    expect(R.D).toBeLessThanOrEqual(7.4);
  });

  it("offsets every edge inward by exactly the setback", () => {
    const n = R.poly.length;
    for (let i = 0; i < n; i++) {
      expect(insideConvex(R.poly, R.inset[i])).toBe(true);
      const a = R.poly[i];
      const b = R.poly[(i + 1) % n];
      expect(lineDist(R.inset[i], a, b)).toBeCloseTo(SETBACK, 9);
      expect(lineDist(R.inset[(i + 1) % n], a, b)).toBeCloseTo(SETBACK, 9);
    }
  });

  it("keeps the chimney inside its margins", () => {
    const [x0, y0, x1, y1] = R.obs;
    expect(x0).toBeGreaterThanOrEqual(1.5);
    expect(x1).toBeLessThanOrEqual(R.W - 1.5 + 1e-9);
    expect(y0).toBeGreaterThanOrEqual(1.0);
    expect(y1).toBeLessThanOrEqual(R.D - 1.0 + 1e-9);
  });

  it("places only modules inside the setback and clear of the chimney", () => {
    const [x0, y0, x1, y1] = R.obs;
    for (const [x, y] of search(seed).best.mods) {
      const corners: Pt[] = [
        [x, y],
        [x + MOD.w, y],
        [x + MOD.w, y + MOD.h],
        [x, y + MOD.h],
      ];
      corners.forEach((c) => expect(insideConvex(R.inset, c)).toBe(true));
      const hitsChimney =
        x < x1 + CLEARANCE &&
        x + MOD.w > x0 - CLEARANCE &&
        y < y1 + CLEARANCE &&
        y + MOD.h > y0 - CLEARANCE;
      expect(hitsChimney).toBe(false);
    }
  });

  it("never overlaps two modules", () => {
    const m = search(seed).best.mods;
    for (let i = 0; i < m.length; i++)
      for (let j = i + 1; j < m.length; j++) {
        const overlap =
          m[i][0] < m[j][0] + MOD.w - 1e-9 &&
          m[j][0] < m[i][0] + MOD.w - 1e-9 &&
          m[i][1] < m[j][1] + MOD.h - 1e-9 &&
          m[j][1] < m[i][1] + MOD.h - 1e-9;
        expect(overlap).toBe(false);
      }
  });

  it("keeps the best of all 256 offsets, first one on a tie", () => {
    const s = search(seed);
    const counts = s.trials.map(([ox, oy]) => place(R, ox, oy).length);
    const max = Math.max(...counts);
    expect(s.best.mods.length).toBe(max);
    const first = counts.indexOf(max);
    expect([s.best.ox, s.best.oy]).toEqual(s.trials[first]);
  });
});

describe("search space and readouts", () => {
  it("searches 256 offsets over one cell period", () => {
    const T = trials();
    expect(T).toHaveLength(256);
    for (const [ox, oy] of T) {
      expect(ox).toBeLessThan(MOD.w + MOD.gap);
      expect(oy).toBeLessThan(MOD.h + MOD.gap);
    }
  });

  it("formats readouts like the prototype", () => {
    expect(kWp(34)).toBeCloseTo(14.62, 9);
    expect(settledReadout(34)).toBe("34 modules · 14.6 kWp");
    expect(sweepReadout(72, 31)).toBe("offset 73/256 · 31 fit");
  });
});
