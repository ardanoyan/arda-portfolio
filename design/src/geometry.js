/* Integer Hull: polytope geometry (pure functions, no DOM).
   H-representation: planes {n:[a,b,c], d}, meaning n·x <= d. */
const IH = (() => {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / len(a));

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function solve3(h1, h2, h3) {
    const c23 = cross(h2.n, h3.n);
    const det = dot(h1.n, c23);
    if (Math.abs(det) < 1e-10) return null;
    const c31 = cross(h3.n, h1.n);
    const c12 = cross(h1.n, h2.n);
    return [0, 1, 2].map((i) => (h1.d * c23[i] + h2.d * c31[i] + h3.d * c12[i]) / det);
  }

  function inside(H, x, eps = 1e-7) {
    for (const h of H) if (dot(h.n, x) > h.d + eps * Math.max(1, len(h.n))) return false;
    return true;
  }

  function vertices(H) {
    const V = [];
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
  function faces(H, V) {
    const F = [];
    const seen = new Set();
    for (const h of H) {
      const nl = len(h.n);
      const P = V.filter((v) => Math.abs(dot(h.n, v) - h.d) / nl < 1e-6);
      if (P.length < 3) continue;
      const key = P.map((p) => p.map((x) => x.toFixed(5)).join(',')).sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      const c = mul(P.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / P.length);
      const nu = unit(h.n);
      const u = unit(sub(P[0], c));
      const w = cross(nu, u);
      const ang = (p) => Math.atan2(dot(sub(p, c), w), dot(sub(p, c), u));
      P.sort((a, b) => ang(a) - ang(b));
      F.push({ n: nu, d: h.d / nl, pts: P, c });
    }
    return F;
  }

  function centroid(V) {
    return mul(V.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / V.length);
  }

  function volume(F, V) {
    const g = centroid(V);
    let vol = 0;
    for (const f of F)
      for (let i = 1; i + 1 < f.pts.length; i++)
        vol += dot(sub(f.pts[0], g), cross(sub(f.pts[i], g), sub(f.pts[i + 1], g))) / 6;
    return vol;
  }

  function lattice(H, lo, hi) {
    const Z = [];
    for (let x = lo; x <= hi; x++)
      for (let y = lo; y <= hi; y++)
        for (let z = lo; z <= hi; z++) if (inside(H, [x, y, z], 1e-9)) Z.push([x, y, z]);
    return Z;
  }

  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  };

  /* Facets of conv(Z) for integer points Z, as integer planes n·x <= d. */
  function hullPlanes(Z) {
    const planes = new Map();
    const m = Z.length;
    for (let i = 0; i < m; i++)
      for (let j = i + 1; j < m; j++)
        for (let k = j + 1; k < m; k++) {
          let n = cross(sub(Z[j], Z[i]), sub(Z[k], Z[i]));
          if (!n[0] && !n[1] && !n[2]) continue;
          const g = gcd(gcd(n[0], n[1]), n[2]);
          n = n.map((x) => x / g);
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
            n = n.map((x) => -x || 0);
            d = -d;
          }
          planes.set(n.join(',') + '|' + d, { n, d });
        }
    return [...planes.values()];
  }

  function lpOpt(V, c) {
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

  const integral = (x) => x.every((t) => Math.abs(t - Math.round(t)) < 1e-6);

  /* Cutting-plane run with facets of the integer hull as cuts.
     Phase A: cut the LP optimum until it is integral (the solve).
     Phase B: keep cutting until the block is the integer hull (the finish). */
  function cuttingPlanes(H0, HI, c) {
    let H = H0.slice();
    let V = vertices(H);
    let remaining = HI.filter((h) => V.some((v) => dot(h.n, v) > h.d + 1e-7));
    const states = [];
    const snap = (cut, phase) => {
      const F = faces(H, V);
      const opt = lpOpt(V, c);
      states.push({ H: H.slice(), V, F, opt, cut, phase, vol: volume(F, V) });
      return opt;
    };
    let opt = snap(null, 'relaxation');
    let solvedAt = null;
    while (!integral(opt.x)) {
      let pick = null;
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
      opt = snap(pick, 'solve');
    }
    solvedAt = states.length - 1;
    for (;;) {
      let pick = null;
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
      snap(pick, 'finish');
    }
    return { states, solvedAt };
  }

  function rotation(r) {
    const a = r() * Math.PI * 2;
    const b = Math.acos(2 * r() - 1);
    const g = r() * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    return [
      [ca * cg - sa * cb * sg, -ca * sg - sa * cb * cg, sa * sb],
      [sa * cg + ca * cb * sg, -sa * sg + ca * cb * cg, -ca * sb],
      [sb * sg, sb * cg, cb],
    ];
  }
  const apply = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];

  /* A random instance whose solve takes 2 to 5 cuts and whose finish takes a few more. */
  function instance(seed, fixedAttempt) {
    const N = 5;
    const first = fixedAttempt ?? 0;
    const last = fixedAttempt ?? 599;
    for (let attempt = first; attempt <= last; attempt++) {
      const r = rng(seed * 7919 + attempt * 104729 + 13);
      const center = [2.5 + (r() - 0.5) * 0.5, 2.5 + (r() - 0.5) * 0.5, 2.5 + (r() - 0.5) * 0.5];
      const M = 10 + Math.floor(r() * 3);
      const R = rotation(r);
      const H = [];
      for (let i = 0; i < M; i++) {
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
      const c = [2 + Math.floor(r() * 5), 1 + Math.floor(r() * 5), 1 + Math.floor(r() * 4)];
      const vals = Z.map((p) => dot(c, p)).sort((a, b) => b - a);
      if (vals[0] - vals[1] < 1) continue;
      const run = cuttingPlanes(H, HI, c);
      if (!run) continue;
      const solveCuts = run.solvedAt;
      const total = run.states.length - 1;
      if (solveCuts < 2 || solveCuts > 5 || total < 6 || total > 13) continue;
      const zIP = vals[0];
      const xIP = Z.find((p) => dot(c, p) === zIP);
      return { seed, attempt, H, Z, HI, c, zIP, xIP, ...run, center: centroid(V) };
    }
    return null;
  }

  return { dot, sub, add, mul, cross, len, unit, rng, vertices, faces, volume, lattice, hullPlanes, cuttingPlanes, instance, integral, centroid };
})();
if (typeof module !== 'undefined') module.exports = IH;
