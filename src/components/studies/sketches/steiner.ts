import { C, clamp, diamond, line, rng, type Pt, type Sketch } from "./common";

/* S8: a graph, its terminals and a Steiner tree */
type State = { P: Pt[]; E: number[][]; terms: number[]; order: [number, number][] };

export const steiner: Sketch<State> = {
  alt: "Sketch: a graph with seven terminals and a tree that connects them through a few extra nodes.",
  init() {
    const r = rng(808),
      P: Pt[] = [];
    while (P.length < 46) {
      const p: Pt = [0.05 + r() * 0.9, 0.08 + r() * 0.84];
      if (P.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1] * 0.75) > 0.07)) P.push(p);
    }
    const n = P.length,
      d = (i: number, j: number) => Math.hypot(P[i][0] - P[j][0], (P[i][1] - P[j][1]) * 0.75);
    const E = new Set<string>(),
      adj: number[][] = P.map(() => []);
    const add = (i: number, j: number) => {
      const k = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!E.has(k)) {
        E.add(k);
        adj[i].push(j);
        adj[j].push(i);
      }
    };
    for (let i = 0; i < n; i++) {
      const nn = [...Array(n).keys()]
        .filter((j) => j !== i)
        .sort((a, b) => d(i, a) - d(i, b))
        .slice(0, 3);
      nn.forEach((j) => add(i, j));
    }
    const inT = new Array(n).fill(false);
    inT[0] = true; // global MST keeps the graph connected
    for (let it = 1; it < n; it++) {
      let bi = -1,
        bj = -1,
        bd = 9;
      for (let i = 0; i < n; i++)
        if (inT[i])
          for (let j = 0; j < n; j++)
            if (!inT[j] && d(i, j) < bd) {
              bd = d(i, j);
              bi = i;
              bj = j;
            }
      inT[bj] = true;
      add(bi, bj);
    }
    const terms = [3, 11, 17, 24, 30, 38, 43];
    const dij = (src: number) => {
      const dist = new Array<number>(n).fill(Infinity),
        prev = new Array<number>(n).fill(-1),
        done = new Array<boolean>(n).fill(false);
      dist[src] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || dist[u] === Infinity) break;
        done[u] = true;
        for (const v of adj[u])
          if (dist[u] + d(u, v) < dist[v]) {
            dist[v] = dist[u] + d(u, v);
            prev[v] = u;
          }
      }
      return { dist, prev };
    };
    const sp = terms.map((t) => dij(t));
    const inTree = [0],
      tree = new Set<string>();
    while (inTree.length < terms.length) {
      let bi = -1,
        bj = -1,
        bd = Infinity;
      for (const a of inTree)
        for (let b = 0; b < terms.length; b++)
          if (!inTree.includes(b) && sp[a].dist[terms[b]] < bd) {
            bd = sp[a].dist[terms[b]];
            bi = a;
            bj = b;
          }
      let v = terms[bj];
      while (v !== terms[bi]) {
        const u = sp[bi].prev[v];
        tree.add(u < v ? `${u}-${v}` : `${v}-${u}`);
        v = u;
      }
      inTree.push(bj);
    }
    const T = [...tree].map((k) => k.split("-").map(Number));
    const order: [number, number][] = [];
    const seen = new Set([terms[0]]);
    const q = [terms[0]];
    while (q.length) {
      const u = q.shift()!;
      for (const [a, b] of T) {
        const o = a === u ? b : b === u ? a : -1;
        if (o >= 0 && !seen.has(o)) {
          seen.add(o);
          order.push([u, o]);
          q.push(o);
        }
      }
    }
    return { P, E: [...E].map((k) => k.split("-").map(Number)), terms, order };
  },
  draw(ctx, w, h, t, s) {
    const X = (p: Pt): Pt => [14 + p[0] * (w - 28), 12 + p[1] * (h - 30)];
    for (const [a, b] of s.E) line(ctx, [X(s.P[a]), X(s.P[b])], C.faint);
    const k = clamp((t % 7) / 3.2, 0, 1) * s.order.length;
    const used = new Set<number>();
    s.order.forEach(([a, b], i) => {
      if (i > k) return;
      const f = clamp(k - i, 0, 1),
        A = X(s.P[a]),
        B = X(s.P[b]);
      line(ctx, [A, [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]], C.stone, 1.5);
      used.add(a);
      if (f >= 1) used.add(b);
    });
    s.P.forEach((p, i) => {
      if (s.terms.includes(i)) return;
      const [x, y] = X(p);
      ctx.fillStyle = used.has(i) ? C.stone : C.soft;
      ctx.beginPath();
      ctx.arc(x, y, used.has(i) ? 2.4 : 1.6, 0, 7);
      ctx.fill();
    });
    s.terms.forEach((i) => {
      const [x, y] = X(s.P[i]);
      diamond(ctx, x, y, 5, C.chalk);
    });
  },
};
