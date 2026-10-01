import { describe, expect, it } from "vitest";
import {
  cross,
  dot,
  faces,
  hullPlanes,
  inside,
  instance,
  integral,
  lattice,
  len,
  sub,
  vertices,
  volume,
  BOX,
  type HullInstance,
  type Plane,
  type Vec3,
} from "@/lib/integer-hull/geometry";
import { PRESETS, presetIndex, presetInstance } from "@/lib/integer-hull/presets";
import { formatGap, formatPoint, phaseAt, stepInfo } from "@/lib/integer-hull/readout";

const EPS = 1e-7;
const viol = (h: Plane, x: Vec3) => (dot(h.n, x) - h.d) / len(h.n);
const sameX = (a: Vec3, b: Vec3) => len(sub(a, b)) < 1e-6;
const key = (x: Vec3) => x.map((t) => Math.round(t)).join(",");

const runs: [string, HullInstance][] = PRESETS.map(([s, a], i) => [
  `preset ${i} [${s}, ${a}]`,
  presetInstance(i),
]);

describe.each(runs)("%s", (_, inst) => {
  const { states, solvedAt, Z, HI, c, zIP, xIP } = inst;
  const total = states.length - 1;
  const last = states[total];

  it("replays the brief's acceptance window: 2 to 5 solving cuts, 6 to 13 in all", () => {
    expect(solvedAt).toBeGreaterThanOrEqual(2);
    expect(solvedAt).toBeLessThanOrEqual(5);
    expect(total).toBeGreaterThanOrEqual(6);
    expect(total).toBeLessThanOrEqual(13);
  });

  /* Brief 8.3, test 1 */
  it("ends with every vertex of the block integral", () => {
    for (const v of last.V) expect(integral(v)).toBe(true);
  });

  /* Brief 8.3, test 2 */
  it("never cuts off an integer point of the initial block (cuts are valid)", () => {
    expect(Z.length).toBeGreaterThan(0);
    for (const st of states.slice(1))
      for (const p of Z) expect(dot(st.cut!.n, p)).toBeLessThanOrEqual(st.cut!.d);
  });

  /* Brief 8.3, test 3 */
  it("never raises the LP bound", () => {
    for (let k = 1; k <= total; k++) expect(states[k].opt.z).toBeLessThanOrEqual(states[k - 1].opt.z + 1e-9);
  });

  /* Brief 8.3, test 4 */
  it("at solvedAt, the LP optimum is integral and is the best integer point", () => {
    const { x, z } = states[solvedAt].opt;
    expect(integral(x)).toBe(true);
    expect(z).toBeCloseTo(zIP, 9);
    expect(sameX(x, xIP)).toBe(true);
  });

  /* Brief 8.3, test 5 */
  it("strictly loses volume at every cut", () => {
    for (let k = 1; k <= total; k++) expect(states[k].vol).toBeLessThan(states[k - 1].vol - 1e-9);
  });

  it("is still fractional at the optimum before solvedAt (phase A only cuts while it must)", () => {
    for (let k = 0; k < solvedAt; k++) expect(integral(states[k].opt.x)).toBe(false);
  });

  it("labels phases relaxation, then solve up to solvedAt, then finish", () => {
    states.forEach((st, k) => {
      expect(st.phase).toBe(k === 0 ? "relaxation" : k <= solvedAt ? "solve" : "finish");
      expect(st.cut === null).toBe(k === 0);
    });
  });

  it("finds every integer point inside the lattice box (the 0 to 5 box loses none)", () => {
    expect(lattice(inst.H, -2, BOX + 2)).toEqual(Z);
  });

  it("has a unique integer optimum, so the ending is not a tie", () => {
    expect(dot(c, xIP)).toBe(zIP);
    for (const p of Z) if (key(p) !== key(xIP)) expect(dot(c, p)).toBeLessThanOrEqual(zIP - 1);
  });

  it("cuts only with integer, gcd-reduced facets of the integer hull", () => {
    const g = (a: number, b: number): number => (b ? g(b, a % b) : Math.abs(a));
    for (const st of states.slice(1)) {
      const h = st.cut!;
      expect(HI).toContain(h);
      for (const t of [...h.n, h.d]) expect(Number.isInteger(t)).toBe(true);
      expect(g(g(Math.abs(h.n[0]), Math.abs(h.n[1])), Math.abs(h.n[2]))).toBe(1);
      /* a facet: at least three affinely independent points of Z lie on it */
      expect(Z.filter((p) => dot(h.n, p) === h.d).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("makes every cut remove part of the block it cuts", () => {
    for (let k = 1; k <= total; k++) {
      const h = states[k].cut!;
      expect(states[k - 1].V.some((v) => viol(h, v) > EPS)).toBe(true);
    }
  });

  it("in phase A, cuts the most violated facet at the current LP optimum", () => {
    for (let k = 1; k <= solvedAt; k++) {
      const x = states[k - 1].opt.x;
      const used = new Set(states.slice(1, k).map((s) => s.cut));
      const live = HI.filter((h) => !used.has(h) && states[0].V.some((v) => viol(h, v) > EPS));
      const best = Math.max(...live.map((h) => viol(h, x)));
      expect(viol(states[k].cut!, x)).toBeGreaterThan(EPS);
      expect(viol(states[k].cut!, x)).toBe(best);
    }
  });

  it("in phase B, cuts the deepest remaining facet first", () => {
    for (let k = solvedAt + 1; k <= total; k++) {
      const V = states[k - 1].V;
      const used = new Set(states.slice(1, k).map((s) => s.cut));
      const depth = (h: Plane) => Math.max(...V.map((v) => viol(h, v)));
      const live = HI.filter((h) => !used.has(h));
      expect(depth(states[k].cut!)).toBe(Math.max(...live.map(depth)));
    }
  });

  it("ends exactly at the integer hull conv(Z)", () => {
    const hullV = vertices(HI);
    expect(new Set(last.V.map(key))).toEqual(new Set(hullV.map(key)));
    for (const p of Z) expect(inside(last.H, p)).toBe(true);
    expect(last.vol).toBeCloseTo(volume(faces(HI, hullV), hullV), 9);
    /* no facet of the hull is left that still cuts the block */
    for (const h of HI) for (const v of last.V) expect(viol(h, v)).toBeLessThanOrEqual(EPS);
  });

  it("orders every face counter-clockwise seen from outside, and is a closed polytope", () => {
    for (const st of states) {
      let edges = 0;
      for (const f of st.F) {
        let newell: Vec3 = [0, 0, 0];
        f.pts.forEach((p, i) => {
          const q = f.pts[(i + 1) % f.pts.length];
          const cq = cross(p, q);
          newell = [newell[0] + cq[0], newell[1] + cq[1], newell[2] + cq[2]];
        });
        expect(dot(newell, f.n)).toBeGreaterThan(0);
        for (const p of f.pts) expect(Math.abs(dot(f.n, p) - f.d)).toBeLessThan(1e-6);
        edges += f.pts.length;
      }
      /* Euler: V - E + F = 2, with each edge shared by two faces */
      expect(st.V.length - edges / 2 + st.F.length).toBe(2);
      expect(st.vol).toBeGreaterThan(0);
    }
  });

  it("reads out the brief's phases, and a zero gap from the solve on", () => {
    expect(stepInfo(inst, 0).phase).toBe("Relaxation");
    expect(stepInfo(inst, solvedAt).phase).toBe("Solved");
    expect(stepInfo(inst, total).phase).toBe("Integer hull");
    for (let k = solvedAt; k <= total; k++) {
      expect(formatGap(stepInfo(inst, k).gap)).toBe("0.0%");
      expect(stepInfo(inst, k).integral).toBe(true);
    }
    /* Before the solve the gap is positive, or zero only through a tie: the bound
       is already tight, the optimal set is an edge or face that contains xIP,
       but the corner the LP returns is fractional (presets 18 and 20 do this
       for a step or two; on 18 the integer point sits mid-edge). */
    for (let k = 0; k < solvedAt; k++) {
      const { gap, z } = stepInfo(inst, k);
      expect(gap).toBeGreaterThanOrEqual(0);
      if (gap === 0) {
        const optimal = states[k].V.filter((v) => Math.abs(dot(c, v) - z) < 1e-9);
        expect(optimal.length).toBeGreaterThan(1);
        expect(inside(states[k].H, xIP)).toBe(true);
      }
    }
  });
});

describe("instance search", () => {
  it("returns null when the one attempt it may try is invalid", () => {
    /* attempt 0 of seed 19 is rejected; the preset is attempt 1 */
    expect(instance(19, 0)).toBeNull();
  });

  it("is deterministic", () => {
    expect(instance(19, 1)).toEqual(instance(19, 1));
  });
});

describe("volume", () => {
  /* independent of the presets, so a consistently wrong volume can't hide */
  it("is 1 for the unit cube and 1/6 for the corner tetrahedron", () => {
    const cube: Plane[] = [
      { n: [1, 0, 0], d: 1 }, { n: [-1, 0, 0], d: 0 },
      { n: [0, 1, 0], d: 1 }, { n: [0, -1, 0], d: 0 },
      { n: [0, 0, 1], d: 1 }, { n: [0, 0, -1], d: 0 },
    ];
    const tet: Plane[] = [
      { n: [-1, 0, 0], d: 0 }, { n: [0, -1, 0], d: 0 }, { n: [0, 0, -1], d: 0 }, { n: [1, 1, 1], d: 1 },
    ];
    for (const [H, want] of [[cube, 1], [tet, 1 / 6]] as const) {
      const V = vertices(H);
      expect(volume(faces(H, V), V)).toBeCloseTo(want, 12);
    }
  });
});

describe("hullPlanes", () => {
  it("finds the six facets of the unit cube", () => {
    const Z: Vec3[] = [];
    for (let x = 0; x <= 1; x++) for (let y = 0; y <= 1; y++) for (let z = 0; z <= 1; z++) Z.push([x, y, z]);
    const P = hullPlanes(Z)
      .map((h) => `${h.n.join(",")}|${h.d}`)
      .sort();
    expect(P).toEqual(["-1,0,0|0", "0,-1,0|0", "0,0,-1|0", "0,0,1|1", "0,1,0|1", "1,0,0|1"]);
  });
});

describe("readout", () => {
  it("names each phase by step", () => {
    expect([0, 1, 3, 4, 7, 9].map((k) => phaseAt(k, 3, 9))).toEqual([
      "Relaxation",
      "Cutting",
      "Solved",
      "Finishing the hull",
      "Finishing the hull",
      "Integer hull",
    ]);
  });

  it("formats points, bounds and gaps as the room shows them", () => {
    expect(formatPoint([4, 3, 4])).toBe("(4, 3, 4)");
    expect(formatPoint([4.8, 3.956, 2.62])).toBe("(4.80, 3.96, 2.62)");
    expect(formatPoint([3.9999999999, 3, 0])).toBe("(4, 3, 0)");
    expect(formatGap(0)).toBe("0.0%");
    expect(formatGap(0.0042)).toBe("0.42%");
    expect(formatGap(0.0371)).toBe("3.7%");
  });

  it("wraps preset indices both ways", () => {
    expect(presetIndex(-1)).toBe(PRESETS.length - 1);
    expect(presetIndex(PRESETS.length)).toBe(0);
    expect(PRESETS).toHaveLength(30);
  });
});
