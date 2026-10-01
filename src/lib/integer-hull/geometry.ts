/*
  Integer Hull: polytope geometry (brief section 8.2).
  Pure functions, no DOM. Ported line for line from concept.html `IH`;
  tests/integer-hull.parity.test.ts runs both and compares every state.

  H-representation: planes {n, d} meaning n·x <= d. Vertices come from plane
  triplets with a feasibility check; faces are the vertex sets on each plane,
  ordered counter-clockwise seen from outside. The integer hull's facets are
  computed by exact integer arithmetic (gcd-reduced normals), so the cuts are
  integer planes and the final block's vertices land exactly on the lattice.

  Floating-point expressions keep the prototype's evaluation order on
  purpose: the instance search accepts or rejects candidates on thresholds,
  so a reordered sum could change which [seed, attempt] pairs are valid.
*/

export type Vec3 = [number, number, number];
export type Plane = { n: Vec3; d: number };
export type Face = { n: Vec3; d: number; pts: Vec3[]; c: Vec3 };
export type LpResult = { x: Vec3; z: number };
export type Phase = "relaxation" | "solve" | "finish";

export type HullState = {
  H: Plane[];
  V: Vec3[];
  F: Face[];
  opt: LpResult;
  /* the cut that produced this state; null for the relaxation */
  cut: Plane | null;
  phase: Phase;
  vol: number;
};

export type CuttingRun = { states: HullState[]; solvedAt: number };

export type HullInstance = CuttingRun & {
  seed: number;
  attempt: number;
  /* the initial block (the LP relaxation) */
  H: Plane[];
  /* integer points of the initial block */
  Z: Vec3[];
  /* facets of the integer hull conv(Z) */
  HI: Plane[];
  /* objective, maximised */
  c: Vec3;
  zIP: number;
  xIP: Vec3;
  center: Vec3;
};

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: Vec3) => mul(a, 1 / len(a));

/* mulberry32: small, fast, and the presets depend on its exact stream. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* The point where three planes meet (Cramer's rule), or null if they don't. */
function solve3(h1: Plane, h2: Plane, h3: Plane): Vec3 | null {
  const c23 = cross(h2.n, h3.n);
  const det = dot(h1.n, c23);
  if (Math.abs(det) < 1e-10) return null;
  const c31 = cross(h3.n, h1.n);
  const c12 = cross(h1.n, h2.n);
  const at = (i: number) => (h1.d * c23[i] + h2.d * c31[i] + h3.d * c12[i]) / det;
  return [at(0), at(1), at(2)];
}

export function inside(H: Plane[], x: Vec3, eps = 1e-7): boolean {
  for (const h of H) if (dot(h.n, x) > h.d + eps * Math.max(1, len(h.n))) return false;
  return true;
}

export function vertices(H: Plane[]): Vec3[] {
  const V: Vec3[] = [];
  for (let i = 0; i < H.length; i++)
    for (let j = i + 1; j < H.length; j++)
      for (let k = j + 1; k < H.length; k++) {
        const x = solve3(H[i], H[j], H[k]);
        if (!x || !inside(H, x, 1e-6)) continue;
        if (!V.some((v) => len(sub(v, x)) < 1e-6)) V.push(x);
      }
  return V;
}

/* Faces as polygons ordered counter-clockwise seen from outside. */
export function faces(H: Plane[], V: Vec3[]): Face[] {
  const F: Face[] = [];
  const seen = new Set<string>();
  for (const h of H) {
    const nl = len(h.n);
    const P = V.filter((v) => Math.abs(dot(h.n, v) - h.d) / nl < 1e-6);
    if (P.length < 3) continue;
    const key = P.map((p) => p.map((x) => x.toFixed(5)).join(","))
      .sort()
      .join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    const c = mul(
      P.reduce((s, p) => add(s, p), [0, 0, 0] as Vec3),
      1 / P.length,
    );
    const nu = unit(h.n);
    const u = unit(sub(P[0], c));
    const w = cross(nu, u);
    const ang = (p: Vec3) => Math.atan2(dot(sub(p, c), w), dot(sub(p, c), u));
    P.sort((a, b) => ang(a) - ang(b));
    F.push({ n: nu, d: h.d / nl, pts: P, c });
  }
  return F;
}

export function centroid(V: Vec3[]): Vec3 {
  return mul(
    V.reduce((s, p) => add(s, p), [0, 0, 0] as Vec3),
    1 / V.length,
  );
}

/* Volume by the divergence theorem: tetrahedra from the centroid to each face fan. */
export function volume(F: Face[], V: Vec3[]): number {
  const g = centroid(V);
  let vol = 0;
  for (const f of F)
    for (let i = 1; i + 1 < f.pts.length; i++)
      vol += dot(sub(f.pts[0], g), cross(sub(f.pts[i], g), sub(f.pts[i + 1], g))) / 6;
  return vol;
}

/* Integer points of the block inside the box [lo, hi]^3. */
export function lattice(H: Plane[], lo: number, hi: number): Vec3[] {
  const Z: Vec3[] = [];
  for (let x = lo; x <= hi; x++)
    for (let y = lo; y <= hi; y++)
      for (let z = lo; z <= hi; z++) if (inside(H, [x, y, z], 1e-9)) Z.push([x, y, z]);
  return Z;
}

const gcd = (a: number, b: number) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

/* Facets of conv(Z) for integer points Z, as integer planes n·x <= d. */
export function hullPlanes(Z: Vec3[]): Plane[] {
  const planes = new Map<string, Plane>();
  const m = Z.length;
  for (let i = 0; i < m; i++)
    for (let j = i + 1; j < m; j++)
      for (let k = j + 1; k < m; k++) {
        let n = cross(sub(Z[j], Z[i]), sub(Z[k], Z[i]));
        if (!n[0] && !n[1] && !n[2]) continue;
        const g = gcd(gcd(n[0], n[1]), n[2]);
        n = [n[0] / g, n[1] / g, n[2] / g];
        let d = dot(n, Z[i]);
        let pos = false;
        let neg = false;
        for (const p of Z) {
          const s = dot(n, p) - d;
          if (s > 0) pos = true;
          else if (s < 0) neg = true;
          if (pos && neg) break;
        }
        if ((pos && neg) || (!pos && !neg)) continue;
        if (pos) {
          /* `|| 0` turns -0 into 0 so equal planes share one key */
          n = [-n[0] || 0, -n[1] || 0, -n[2] || 0];
          d = -d;
        }
        planes.set(n.join(",") + "|" + d, { n, d });
      }
  return [...planes.values()];
}

/* argmax c·x over the vertices; the first vertex wins a tie. */
export function lpOpt(V: Vec3[], c: Vec3): LpResult {
  let best = V[0];
  let z = -Infinity;
  for (const v of V) {
    const s = dot(c, v);
    if (s > z) {
      z = s;
      best = v;
    }
  }
  return { x: best, z };
}

export const integral = (x: Vec3) => x.every((t) => Math.abs(t - Math.round(t)) < 1e-6);

/* Cutting-plane run with facets of the integer hull as cuts.
   Phase A: cut the LP optimum until it is integral (the solve).
   Phase B: keep cutting until the block is the integer hull (the finish). */
export function cuttingPlanes(H0: Plane[], HI: Plane[], c: Vec3): CuttingRun | null {
  const H = H0.slice();
  let V = vertices(H);
  let remaining = HI.filter((h) => V.some((v) => dot(h.n, v) > h.d + 1e-7));
  const states: HullState[] = [];
  const snap = (cut: Plane | null, phase: Phase) => {
    const F = faces(H, V);
    const opt = lpOpt(V, c);
    states.push({ H: H.slice(), V, F, opt, cut, phase, vol: volume(F, V) });
    return opt;
  };
  let opt = snap(null, "relaxation");
  while (!integral(opt.x)) {
    let pick: Plane | null = null;
    let viol = 1e-7;
    for (const h of remaining) {
      const s = (dot(h.n, opt.x) - h.d) / len(h.n);
      if (s > viol) {
        viol = s;
        pick = h;
      }
    }
    if (!pick) return null;
    H.push(pick);
    remaining = remaining.filter((h) => h !== pick);
    V = vertices(H);
    opt = snap(pick, "solve");
  }
  const solvedAt = states.length - 1;
  for (;;) {
    let pick: Plane | null = null;
    let depth = 1e-7;
    for (const h of remaining) {
      let m = -Infinity;
      for (const v of V) m = Math.max(m, (dot(h.n, v) - h.d) / len(h.n));
      if (m > depth) {
        depth = m;
        pick = h;
      }
    }
    if (!pick) break;
    H.push(pick);
    remaining = remaining.filter((h) => h !== pick);
    V = vertices(H);
    snap(pick, "finish");
  }
  return { states, solvedAt };
}

type Mat3 = [Vec3, Vec3, Vec3];

/* A uniformly random rotation from three draws (Euler angles, z-x-z). */
function rotation(r: () => number): Mat3 {
  const a = r() * Math.PI * 2;
  const b = Math.acos(2 * r() - 1);
  const g = r() * Math.PI * 2;
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cg = Math.cos(g),
    sg = Math.sin(g);
  return [
    [ca * cg - sa * cb * sg, -ca * sg - sa * cb * cg, sa * sb],
    [sa * cg + ca * cb * sg, -sa * sg + ca * cb * cg, -ca * sb],
    [sb * sg, sb * cg, cb],
  ];
}
const apply = (R: Mat3, v: Vec3): Vec3 => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];

/* Side of the lattice box [0, N]^3. */
export const BOX = 5;

/* A random instance whose solve takes 2 to 5 cuts and whose finish takes a few more.
   With `fixedAttempt` only that attempt is tried, which is how presets replay. */
export function instance(seed: number, fixedAttempt?: number): HullInstance | null {
  const N = BOX;
  const first = fixedAttempt ?? 0;
  const last = fixedAttempt ?? 599;
  for (let attempt = first; attempt <= last; attempt++) {
    const r = rng(seed * 7919 + attempt * 104729 + 13);
    const center: Vec3 = [
      2.5 + (r() - 0.5) * 0.5,
      2.5 + (r() - 0.5) * 0.5,
      2.5 + (r() - 0.5) * 0.5,
    ];
    const M = 10 + Math.floor(r() * 3);
    const R = rotation(r);
    const H: Plane[] = [];
    for (let i = 0; i < M; i++) {
      /* Fibonacci sphere: golden-angle spiral, jittered */
      const y = 1 - (2 * (i + 0.5)) / M;
      const rad = Math.sqrt(1 - y * y);
      const th = i * 2.399963229728653 + (r() - 0.5) * 0.35;
      const n = apply(R, [Math.cos(th) * rad, y, Math.sin(th) * rad]);
      H.push({ n, d: dot(n, center) + 1.45 + r() * 0.9 });
    }
    const V = vertices(H);
    if (V.length < 10) continue;
    if (V.some((v) => v.some((x) => x < -0.4 || x > N + 0.4))) continue;
    const Z = lattice(H, 0, N);
    if (Z.length < 12 || Z.length > 40) continue;
    const HI = hullPlanes(Z);
    if (HI.length < 8) continue;
    const c: Vec3 = [
      2 + Math.floor(r() * 5),
      1 + Math.floor(r() * 5),
      1 + Math.floor(r() * 4),
    ];
    const vals = Z.map((p) => dot(c, p)).sort((a, b) => b - a);
    if (vals[0] - vals[1] < 1) continue;
    const run = cuttingPlanes(H, HI, c);
    if (!run) continue;
    const solveCuts = run.solvedAt;
    const total = run.states.length - 1;
    if (solveCuts < 2 || solveCuts > 5 || total < 6 || total > 13) continue;
    const zIP = vals[0];
    const xIP = Z.find((p) => dot(c, p) === zIP)!;
    return { seed, attempt, H, Z, HI, c, zIP, xIP, ...run, center: centroid(V) };
  }
  return null;
}
