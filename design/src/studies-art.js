/* Study plates: small generative sketches, one per study, drawn on night plates.
   They illustrate each problem; they are not results. */
const StudyArt = (() => {
  const C = {
    stone: '#e8e6e1', dust: '#a19f9a', chalk: '#d46e54',
    faint: 'rgba(232,230,225,0.10)', soft: 'rgba(232,230,225,0.22)', mid: 'rgba(232,230,225,0.45)',
    chalkSoft: 'rgba(212,110,84,0.38)', well: '#15171a',
  };
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mono = (ctx, px, color) => { ctx.font = `${px}px "IBM Plex Mono", monospace`; ctx.fillStyle = color; };
  const diamond = (ctx, x, y, r, fill, stroke) => {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.1; ctx.stroke(); }
  };
  const line = (ctx, pts, color, width = 1, dash = null) => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
  };

  /* S10: wall time flips the verdict, counted work does not */
  const abtest = {
    init() {
      const r = rng(1010); const za = [], zb = [];
      for (let i = 0; i < 2000; i++) { za.push(gauss(r)); zb.push(gauss(r)); }
      return { za, zb };
    },
    draw(ctx, w, h, t, s) {
      const L = 22, R = w - 22, x = (v) => L + ((v - 0.7) / 0.6) * (R - L);
      const rowA = h * 0.34, rowB = h * 0.54, rowW = h * 0.8;
      const n = Math.floor(t / 0.32);
      const load = (k) => 0.025 + 0.085 * (0.5 + 0.5 * Math.sin(k * 0.11));
      mono(ctx, 10, C.dust);
      ctx.fillText('A', 8, rowA + 3); ctx.fillText('B', 8, rowB + 3); ctx.fillText('work', 8, rowW - 12);
      line(ctx, [[L, rowA], [R, rowA]], C.faint); line(ctx, [[L, rowB], [R, rowB]], C.faint); line(ctx, [[L, rowW], [R, rowW]], C.faint);
      let flips = 0, last = null, verdict = 'B';
      const K = 22;
      for (let j = Math.max(0, n - K); j <= n; j++) {
        const k = j % 2000, sd = load(j);
        const a = 1 + sd * s.za[k], b = 0.965 + sd * s.zb[k];
        const age = (n - j) / K, alpha = 1 - age * 0.85;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = C.stone; ctx.beginPath(); ctx.arc(x(a), rowA, 2.6, 0, 7); ctx.fill();
        ctx.fillStyle = C.chalk; ctx.beginPath(); ctx.arc(x(b), rowB, 2.6, 0, 7); ctx.fill();
        if (j === n) { line(ctx, [[x(a), rowA + 5], [x(b), rowB - 5]], C.soft, 1, [2, 3]); verdict = a < b ? 'A' : 'B'; }
        const v = a < b ? 'A' : 'B'; if (last && v !== last) flips++; last = v;
      }
      ctx.globalAlpha = 1;
      // counted work: the same number every run
      ctx.fillStyle = C.stone; ctx.fillRect(x(1) - 1, rowW - 8, 2, 16);
      ctx.fillStyle = C.chalk; ctx.fillRect(x(0.965) - 1, rowW - 8, 2, 16);
      mono(ctx, 10, verdict === 'A' ? C.stone : C.chalk);
      ctx.fillText(`wall time says ${verdict} is faster`, L, h * 0.14);
      mono(ctx, 10, C.dust); ctx.fillText(`${flips} flips in the last ${K} runs`, L, h * 0.14 + 15);
      mono(ctx, 10, C.chalk); ctx.fillText('work says B, every run', R - 150, rowW + 22);
    },
  };

  /* S6: a UCB bandit learns which heuristic to call */
  const bandit = {
    init() {
      const means = [0.3, 0.52, 0.4, 0.66, 0.24], r = rng(606), N = 720;
      const cnt = [0, 0, 0, 0, 0], sum = [0, 0, 0, 0, 0], seq = [];
      for (let k = 0; k < N; k++) {
        let a = k < 5 ? k : 0, best = -1;
        if (k >= 5) for (let i = 0; i < 5; i++) { const u = sum[i] / cnt[i] + Math.sqrt((2 * Math.log(k)) / cnt[i]); if (u > best) { best = u; a = i; } }
        const rew = r() < means[a] ? 1 : 0; cnt[a]++; sum[a] += rew; seq.push(a);
      }
      return { seq, N, names: ['fix', 'rins', 'lb', 'cross', 'mut'] };
    },
    draw(ctx, w, h, t, s) {
      const n = Math.max(5, Math.floor((t * 60) % (s.N + 120)));
      const m = Math.min(n, s.N), cnt = [0, 0, 0, 0, 0], share = [];
      for (let k = 0; k < m; k++) { cnt[s.seq[k]]++; if (k % 6 === 0) share.push(cnt[3] / (k + 1)); }
      const L = 26, R = w - 22, base = h * 0.86, top = h * 0.5;
      const bw = (R - L) / 5;
      for (let i = 0; i < 5; i++) {
        const bh = (cnt[i] / m) * (base - top) * 1.15;
        const x0 = L + i * bw + bw * 0.22, x1 = bw * 0.56;
        if (i === 3) { ctx.fillStyle = C.chalk; ctx.fillRect(x0, base - bh, x1, bh); }
        else { ctx.strokeStyle = C.mid; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, base - bh + 0.5, x1 - 1, bh - 1); }
        mono(ctx, 9.5, i === 3 ? C.chalk : C.dust); ctx.fillText(s.names[i], x0, base + 14);
      }
      line(ctx, [[L, base], [R, base]], C.soft);
      // share of calls going to the best heuristic, over time
      const cTop = h * 0.12, cBot = h * 0.4;
      line(ctx, [[L, cBot], [R, cBot]], C.faint);
      const pts = share.map((v, i) => [L + (i / (s.N / 6)) * (R - L), cBot - v * (cBot - cTop)]);
      if (pts.length > 1) line(ctx, pts, C.chalk, 1.3);
      mono(ctx, 10, C.dust); ctx.fillText(`share of calls to the best heuristic, ${m} calls`, L, cTop - 4);
    },
  };

  /* S8: a graph, its terminals and a Steiner tree */
  const steiner = {
    init() {
      const r = rng(808), P = [];
      while (P.length < 46) { const p = [0.05 + r() * 0.9, 0.08 + r() * 0.84]; if (P.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1] * 0.75) > 0.07)) P.push(p); }
      const n = P.length, d = (i, j) => Math.hypot(P[i][0] - P[j][0], (P[i][1] - P[j][1]) * 0.75);
      const E = new Set(), adj = P.map(() => []);
      const add = (i, j) => { const k = i < j ? `${i}-${j}` : `${j}-${i}`; if (!E.has(k)) { E.add(k); adj[i].push(j); adj[j].push(i); } };
      for (let i = 0; i < n; i++) { const nn = [...Array(n).keys()].filter((j) => j !== i).sort((a, b) => d(i, a) - d(i, b)).slice(0, 3); nn.forEach((j) => add(i, j)); }
      const inT = new Array(n).fill(false); inT[0] = true; // global MST keeps the graph connected
      for (let it = 1; it < n; it++) { let bi = -1, bj = -1, bd = 9; for (let i = 0; i < n; i++) if (inT[i]) for (let j = 0; j < n; j++) if (!inT[j] && d(i, j) < bd) { bd = d(i, j); bi = i; bj = j; } inT[bj] = true; add(bi, bj); }
      const terms = [3, 11, 17, 24, 30, 38, 43];
      const dij = (src) => { const dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false); dist[src] = 0;
        for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || dist[u] === Infinity) break; done[u] = true; for (const v of adj[u]) if (dist[u] + d(u, v) < dist[v]) { dist[v] = dist[u] + d(u, v); prev[v] = u; } }
        return { dist, prev }; };
      const sp = terms.map((t) => dij(t));
      const inTree = [0], tree = new Set();
      while (inTree.length < terms.length) { let bi = -1, bj = -1, bd = Infinity; for (const a of inTree) for (let b = 0; b < terms.length; b++) if (!inTree.includes(b) && sp[a].dist[terms[b]] < bd) { bd = sp[a].dist[terms[b]]; bi = a; bj = b; }
        let v = terms[bj]; while (v !== terms[bi]) { const u = sp[bi].prev[v]; tree.add(u < v ? `${u}-${v}` : `${v}-${u}`); v = u; } inTree.push(bj); }
      const T = [...tree].map((k) => k.split('-').map(Number));
      const order = []; const seen = new Set([terms[0]]); const q = [terms[0]];
      while (q.length) { const u = q.shift(); for (const [a, b] of T) { const o = a === u ? b : b === u ? a : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); order.push([u, o]); q.push(o); } } }
      return { P, E: [...E].map((k) => k.split('-').map(Number)), terms, order };
    },
    draw(ctx, w, h, t, s) {
      const X = (p) => [14 + p[0] * (w - 28), 12 + p[1] * (h - 30)];
      for (const [a, b] of s.E) line(ctx, [X(s.P[a]), X(s.P[b])], C.faint);
      const k = clamp((t % 7) / 3.2, 0, 1) * s.order.length;
      const used = new Set();
      s.order.forEach(([a, b], i) => {
        if (i > k) return;
        const f = clamp(k - i, 0, 1), A = X(s.P[a]), B = X(s.P[b]);
        line(ctx, [A, [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]], C.stone, 1.5);
        used.add(a); if (f >= 1) used.add(b);
      });
      s.P.forEach((p, i) => { if (s.terms.includes(i)) return; const [x, y] = X(p); ctx.fillStyle = used.has(i) ? C.stone : C.soft; ctx.beginPath(); ctx.arc(x, y, used.has(i) ? 2.4 : 1.6, 0, 7); ctx.fill(); });
      s.terms.forEach((i) => { const [x, y] = X(s.P[i]); diamond(ctx, x, y, 5, C.chalk); });
    },
  };

  /* S7: branch-and-bound learns from an infeasible node and prunes a later one */
  const conflict = {
    init() {
      const nodes = [];
      const visit = (path) => {
        const key = path.join('');
        if (key === '011') { nodes.push({ path, pruned: true }); return; }
        nodes.push({ path, infeasible: key === '001' });
        if (path.length < 4 && key !== '001') { visit(path.concat(0)); visit(path.concat(1)); }
      };
      visit([]);
      return { nodes };
    },
    draw(ctx, w, h, t, s) {
      const top = 22, dy = (h - 70) / 4;
      const pos = (path) => { let lo = 0, hi = 1; for (const b of path) { const m = (lo + hi) / 2; if (b) lo = m; else hi = m; } return [16 + ((lo + hi) / 2) * (w - 32), top + path.length * dy]; };
      const k = Math.floor(clamp((t % 9) / 6, 0, 1) * s.nodes.length);
      // the whole tree, faint, so the plate is never empty; the search draws over it in order
      s.nodes.forEach((nd) => { if (nd.path.length) line(ctx, [pos(nd.path.slice(0, -1)), pos(nd.path)], 'rgba(232,230,225,0.06)'); });
      s.nodes.forEach((nd, i) => {
        if (i > k || !nd.path.length) return;
        line(ctx, [pos(nd.path.slice(0, -1)), pos(nd.path)], C.soft);
      });
      let showLearn = false;
      s.nodes.forEach((nd, i) => {
        if (i > k) return;
        const [x, y] = pos(nd.path);
        if (nd.infeasible) { ctx.strokeStyle = C.chalk; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke(); showLearn = true; }
        else if (nd.pruned) { ctx.strokeStyle = C.chalk; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.stroke();
          const a = pos(['0', '0', '1'].map(Number)); line(ctx, [[a[0] + 6, a[1]], [x - 7, y]], C.chalkSoft, 1, [3, 3]); }
        else { ctx.fillStyle = nd.path.length === 4 ? C.mid : C.stone; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
      });
      mono(ctx, 10, C.dust);
      for (let d = 1; d <= 4; d++) ctx.fillText(`x${d}`, 4, top + d * dy - dy / 2 + 3);
      if (showLearn) { mono(ctx, 10, C.chalk); ctx.fillText('learned: x1 = 0 and x3 = 1 cannot both hold', 16, h - 14); }
    },
  };

  /* S11: feasibility pump, alternating rounding and projection */
  const pump = {
    init() {
      // a thin slanted region with only two integer points, so the first rounding misses
      const poly = [[5.09, 3.43], [3.09, 2.14], [1.43, 0.67], [3.44, 1.77]];
      const inside = (p) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9; });
      const project = (p) => { if (inside(p)) return p; let best = null, bd = Infinity;
        poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1];
          const u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), q = [a[0] + u * dx, a[1] + u * dy], dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) { bd = dd; best = q; } });
        return best; };
      const steps = []; let x = [5.09, 3.43]; let prevR = null;
      for (let it = 0; it < 8; it++) {
        let rd = [Math.round(x[0]), Math.round(x[1])];
        if (prevR && rd[0] === prevR[0] && rd[1] === prevR[1]) { const fx = Math.abs(x[0] - rd[0]), fy = Math.abs(x[1] - rd[1]); if (fx > fy) rd[0] += x[0] > rd[0] ? 1 : -1; else rd[1] += x[1] > rd[1] ? 1 : -1; }
        steps.push({ from: x, round: rd, ok: inside(rd) });
        if (inside(rd)) break;
        prevR = rd; x = project(rd); steps[steps.length - 1].proj = x;
      }
      return { poly, steps };
    },
    draw(ctx, w, h, t, s) {
      const sc = Math.min((w - 40) / 6, (h - 46) / 4.4), ox = (w - 6 * sc) / 2, oy = h - 24;
      const X = (p) => [ox + p[0] * sc, oy - p[1] * sc];
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const [x, y] = X([i, j]); ctx.fillStyle = C.soft; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
      ctx.beginPath(); s.poly.forEach((p, i) => { const [x, y] = X(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
      ctx.fillStyle = 'rgba(232,230,225,0.06)'; ctx.fill(); ctx.strokeStyle = C.stone; ctx.lineWidth = 1.2; ctx.stroke();
      const k = clamp((t % 8) / 5, 0, 1) * s.steps.length * 2;
      s.steps.forEach((st, i) => {
        const f1 = clamp(k - i * 2, 0, 1), f2 = clamp(k - i * 2 - 1, 0, 1);
        const A = X(st.from), B = X(st.round);
        if (i === 0) { ctx.fillStyle = C.stone; ctx.beginPath(); ctx.arc(A[0], A[1], 3, 0, 7); ctx.fill(); }
        if (f1 > 0) { line(ctx, [A, [A[0] + (B[0] - A[0]) * f1, A[1] + (B[1] - A[1]) * f1]], C.chalk, 1.2, [3, 3]); if (f1 >= 1) diamond(ctx, B[0], B[1], st.ok ? 6 : 4.5, st.ok ? C.chalk : null, C.chalk); }
        if (st.proj && f2 > 0) { const Pp = X(st.proj); line(ctx, [B, [B[0] + (Pp[0] - B[0]) * f2, B[1] + (Pp[1] - B[1]) * f2]], C.stone, 1.1); if (f2 >= 1) { ctx.strokeStyle = C.stone; ctx.beginPath(); ctx.arc(Pp[0], Pp[1], 3, 0, 7); ctx.stroke(); } }
        if (st.ok && f1 >= 1) { mono(ctx, 10, C.chalk); ctx.fillText('feasible', B[0] - 64, B[1] - 8); }
      });
      { const A = X(s.steps[0].from); mono(ctx, 10, C.dust); ctx.fillText('LP optimum', A[0] - 84, A[1] - 6); }
      mono(ctx, 10, C.dust); ctx.fillText('round, then project back', 14, 16);
    },
  };

  /* S1: a single-track line, trains meet only at stations */
  const timetable = {
    init() {
      const S = 6, run = 1, dwell = 0.15, trains = [];
      for (let i = 0; i < 4; i++) trains.push({ dir: 1, t0: i * 2.6, pos: 0 });
      for (let i = 0; i < 4; i++) trains.push({ dir: -1, t0: 0.9 + i * 2.6, pos: S - 1 });
      const occ = new Array(S - 1).fill(null).map(() => []);
      trains.forEach((tr) => { tr.pts = [[tr.t0, tr.pos]]; tr.t = tr.t0; });
      const free = (seg, a, b) => occ[seg].every(([x, y]) => b <= x || a >= y);
      let active = true, guard = 0;
      while (active && guard++ < 400) {
        active = false;
        trains.sort((p, q) => p.t - q.t);
        for (const tr of trains) {
          const nxt = tr.pos + tr.dir; if (nxt < 0 || nxt > S - 1) continue; active = true;
          const seg = Math.min(tr.pos, nxt); let dep = tr.t + dwell;
          while (!free(seg, dep, dep + run)) dep += 0.05;
          if (dep > tr.t + dwell) tr.pts.push([dep, tr.pos]); else tr.pts.push([tr.t + dwell, tr.pos]);
          occ[seg].push([dep, dep + run]); tr.t = dep + run; tr.pos = nxt; tr.pts.push([tr.t, tr.pos]);
          break;
        }
      }
      const T = Math.max(...trains.map((tr) => tr.t)) + 0.3;
      const posAt = (tr, u) => { const p = tr.pts; for (let i = 1; i < p.length; i++) if (u <= p[i][0]) { const [u0, s0] = p[i - 1], [u1, s1] = p[i]; return s0 + (s1 - s0) * ((u - u0) / (u1 - u0 || 1)); } return p[p.length - 1][1]; };
      const meets = [];
      trains.filter((a) => a.dir > 0).forEach((a) => trains.filter((b) => b.dir < 0).forEach((b) => {
        const lo = Math.max(a.pts[0][0], b.pts[0][0]), hi = Math.min(a.pts[a.pts.length - 1][0], b.pts[b.pts.length - 1][0]);
        if (hi <= lo || posAt(a, lo) - posAt(b, lo) >= 0) return;
        for (let u = lo; u <= hi; u += 0.01) if (posAt(a, u) - posAt(b, u) >= -1e-6) { meets.push([u, Math.round(posAt(a, u))]); break; }
      }));
      return { trains, S, T, meets };
    },
    draw(ctx, w, h, t, s) {
      const L = 26, R = w - 12, top = 14, bot = h - 22;
      const X = (u) => L + (u / s.T) * (R - L), Y = (st) => bot - (st / (s.S - 1)) * (bot - top);
      mono(ctx, 9.5, C.dust);
      for (let i = 0; i < s.S; i++) { line(ctx, [[L, Y(i)], [R, Y(i)]], C.faint); ctx.fillText('ABCDEF'[i], 8, Y(i) + 3); }
      const now = ((t % 11) / 9) * s.T;
      // the finished timetable, faint; the clock draws it in
      for (const tr of s.trains) line(ctx, tr.pts.map(([u, st]) => [X(u), Y(st)]), 'rgba(232,230,225,0.08)', 1);
      for (const tr of s.trains) {
        const pts = []; for (let i = 0; i < tr.pts.length; i++) { const [u, st] = tr.pts[i]; if (u <= now) pts.push([X(u), Y(st)]); else { const [u0, s0] = tr.pts[i - 1] || tr.pts[0]; const f = clamp((now - u0) / (u - u0 || 1), 0, 1); if (i > 0) pts.push([X(u0 + (u - u0) * f), Y(s0 + (st - s0) * f)]); break; } }
        if (pts.length > 1) line(ctx, pts, tr.dir > 0 ? C.stone : C.chalk, 1.3);
      }
      // where two trains cross: always at a station, never on the single track
      for (const [u, st] of s.meets) if (u <= now) { ctx.strokeStyle = C.mid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(u), Y(st), 4, 0, 7); ctx.stroke(); }
      if (now < s.T) line(ctx, [[X(now), top - 4], [X(now), bot + 4]], C.soft, 1, [2, 3]);
      mono(ctx, 9.5, C.dust); ctx.fillText('time', R - 26, h - 6);
      if (w > 520) { mono(ctx, 9.5, C.dust); ctx.fillText('trains cross only at stations', L + 8, h - 6); }
    },
    still: 10,
  };

  /* S2: pairings across three days; pricing keeps adding one */
  const crew = {
    init() {
      const r = rng(202), rows = [];
      for (let i = 0; i < 6; i++) { const legs = []; for (let d = 0; d < 3; d++) { if (r() < 0.2 && d > 0) continue; let x = d + 0.08 + r() * 0.12; const nL = 2 + Math.floor(r() * 3); for (let k = 0; k < nL; k++) { const len = 0.07 + r() * 0.08; if (x + len > d + 0.9) break; legs.push([x, len]); x += len + 0.03 + r() * 0.06; } } rows.push(legs); }
      return { rows };
    },
    draw(ctx, w, h, t, s) {
      const L = 16, R = w - 14, top = 30, rowH = (h - top - 30) / s.rows.length;
      const X = (u) => L + (u / 3) * (R - L);
      mono(ctx, 9.5, C.dust);
      for (let d = 0; d < 3; d++) { line(ctx, [[X(d), top - 10], [X(d), h - 26]], C.faint); ctx.fillText(`day ${d + 1}`, X(d) + 4, 16); }
      // the master problem starts with a few pairings; pricing adds one column at a time, then the cycle restarts
      const n = s.rows.length, tick = Math.floor(t / 1.1) % (n + 1), shown = Math.min(n, 2 + tick), adding = tick >= 1 && 2 + tick <= n;
      s.rows.forEach((legs, i) => {
        const y = top + i * rowH + rowH / 2;
        if (i >= shown) { line(ctx, [[X(legs[0][0]), y], [X(legs[legs.length - 1][0] + legs[legs.length - 1][1]), y]], 'rgba(232,230,225,0.07)', 1, [2, 4]); return; }
        const hot = adding && i === shown - 1;
        line(ctx, [[X(legs[0][0]), y], [X(legs[legs.length - 1][0] + legs[legs.length - 1][1]), y]], hot ? C.chalkSoft : C.faint);
        legs.forEach(([u, len]) => { ctx.fillStyle = hot ? C.chalk : C.mid; ctx.fillRect(X(u), y - 3.5, Math.max(2, X(u + len) - X(u)), 7); });
        diamond(ctx, X(legs[0][0]) - 6, y, 3, null, hot ? C.chalk : C.dust);
      });
      mono(ctx, 9.5, C.dust); ctx.fillText(`pairings in the master: ${shown}`, L, h - 8);
      if (adding) { mono(ctx, 9.5, C.chalk); ctx.fillText('+ priced in', R - 70, h - 8); }
    },
    still: 5,
  };

  /* S3: a wind field and the time-optimal route through it */
  const wind = {
    W(x, y, ph) {
      const v = [[0.32 + 0.04 * Math.sin(ph), 0.42, 1.4], [0.68 + 0.04 * Math.cos(ph * 0.8), 0.6, -1.1]];
      let u = 0.55 * Math.exp(-Math.pow((y - 0.3) / 0.12, 2)), w = 0;
      for (const [cx, cy, s] of v) { const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + 0.01; const f = (s * 0.06) / r2 * Math.exp(-r2 / 0.08); u += -dy * f; w += dx * f; }
      return [u, w];
    },
    route(ph) {
      const nx = 30, ny = 18, N = nx * ny, id = (i, j) => j * nx + i, dist = new Array(N).fill(Infinity), prev = new Array(N).fill(-1), done = new Array(N).fill(false);
      const src = id(2, 11), dst = id(27, 6); dist[src] = 0;
      for (;;) { let u = -1; for (let k = 0; k < N; k++) if (!done[k] && (u < 0 || dist[k] < dist[u])) u = k; if (u < 0 || u === dst) break; done[u] = true;
        const ui = u % nx, uj = (u / nx) | 0;
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const vi = ui + di, vj = uj + dj; if (vi < 0 || vj < 0 || vi >= nx || vj >= ny) continue;
          const x0 = ui / (nx - 1), y0 = uj / (ny - 1), x1 = vi / (nx - 1), y1 = vj / (ny - 1), len = Math.hypot(x1 - x0, (y1 - y0) * 0.66);
          const [wu, ww] = this.W((x0 + x1) / 2, (y0 + y1) / 2, ph), gs = Math.max(0.15, 1 + (wu * (x1 - x0) + ww * (y1 - y0) * 0.66) / len);
          const c = dist[u] + len / gs, v = id(vi, vj); if (c < dist[v]) { dist[v] = c; prev[v] = u; } } }
      const path = []; for (let v = dst; v >= 0; v = prev[v]) path.unshift([(v % nx) / (nx - 1), ((v / nx) | 0) / (ny - 1)]); return path;
    },
    init() { return { ph: 0, path: this.route(0), at: 0 }; },
    draw(ctx, w, h, t, s) {
      const ph = t * 0.15; if (t - s.at > 1.2) { s.path = wind.route(ph); s.at = t; }
      const X = (p) => [14 + p[0] * (w - 28), 12 + p[1] * (h - 24)];
      for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) { const x = (i + 0.5) / 16, y = (j + 0.5) / 9, [u, v] = wind.W(x, y, ph), [px, py] = X([x, y]), m = Math.hypot(u, v), k = 26 * Math.min(m, 0.9);
        if (m < 0.02) continue; const dx = (u / m) * k, dy = (v / m) * k * 0.66, col = m > 0.3 ? C.mid : C.soft;
        line(ctx, [[px - dx / 2, py - dy / 2], [px + dx / 2, py + dy / 2]], col); ctx.fillStyle = col; ctx.fillRect(px + dx / 2 - 1.2, py + dy / 2 - 1.2, 2.4, 2.4); }
      const A = X([2 / 29, 11 / 17]), B = X([27 / 29, 6 / 17]);
      line(ctx, [A, B], C.dust, 1, [4, 4]);
      line(ctx, s.path.map(X), C.chalk, 1.6);
      diamond(ctx, A[0], A[1], 5, C.stone); diamond(ctx, B[0], B[1], 5, C.stone);
      mono(ctx, 9.5, C.dust); ctx.fillText('straight', (A[0] + B[0]) / 2 - 20, (A[1] + B[1]) / 2 + 16);
      mono(ctx, 9.5, C.chalk); ctx.fillText('with the wind', 16, 18);
    },
  };

  /* S12: workstations building pallets before each flight's cut-off */
  const cargo = {
    init() {
      // each flight's cargo arrives some time before its cut-off; pallets go to whichever station frees up first
      const r = rng(1212), flights = [], ws = [0.1, 0.1, 0.1, 0.1], jobs = [], blocks = [];
      for (let f = 0; f < 6; f++) flights.push({ cut: 1.9 + f * 1.45 + r() * 0.35, n: 2 + Math.floor(r() * 3) });
      flights.forEach((fl, f) => { for (let k = 0; k < fl.n; k++) jobs.push({ f, rel: fl.cut - 1.75 + r() * 0.5, len: 0.38 + r() * 0.3 }); });
      jobs.sort((a, b) => flights[a.f].cut - flights[b.f].cut || a.rel - b.rel);
      for (const j of jobs) {
        let st = 0, best = Infinity; ws.forEach((free, i) => { const x = Math.max(free, j.rel); if (x < best - 1e-9 || (Math.abs(x - best) < 1e-9 && free < ws[st])) { best = x; st = i; } });
        blocks.push({ f: j.f, st, x: best, len: j.len }); ws[st] = best + j.len + 0.05;
      }
      return { flights, blocks, T: Math.max(...flights.map((f) => f.cut)) + 0.35 };
    },
    draw(ctx, w, h, t, s) {
      const L = 24, R = w - 12, top = 30, rowH = (h - top - 14) / 4, X = (u) => L + (u / s.T) * (R - L);
      const now = ((t % 12) / 10) * s.T;
      const next = s.flights.findIndex((fl) => fl.cut >= now);
      mono(ctx, 9.5, C.dust);
      for (let i = 0; i < 4; i++) { ctx.fillText(`w${i + 1}`, 4, top + i * rowH + rowH / 2 + 3); line(ctx, [[L, top + (i + 1) * rowH], [R, top + (i + 1) * rowH]], C.faint); }
      s.flights.forEach((fl, f) => {
        const gone = fl.cut < now, hot = f === next;
        line(ctx, [[X(fl.cut), top - 8], [X(fl.cut), h - 8]], hot ? C.chalk : gone ? C.faint : C.soft, 1, [3, 3]);
        mono(ctx, 9.5, hot ? C.chalk : gone ? 'rgba(161,159,154,0.5)' : C.dust); ctx.fillText(`F${f + 1}`, X(fl.cut) - 8, 16);
      });
      s.blocks.forEach((b) => {
        const y = top + b.st * rowH + rowH * 0.2, x0 = X(b.x), x1 = X(b.x + b.len), bh = rowH * 0.6, hot = b.f === next;
        const done = clamp((now - b.x) / b.len, 0, 1);
        ctx.fillStyle = C.well; ctx.fillRect(x0, y, x1 - x0, bh);
        if (done > 0) { ctx.fillStyle = hot ? 'rgba(212,110,84,0.55)' : 'rgba(232,230,225,0.28)'; ctx.fillRect(x0, y, (x1 - x0) * done, bh); }
        ctx.strokeStyle = hot ? C.chalk : done >= 1 ? C.soft : C.mid; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y + 0.5, x1 - x0 - 1, bh - 1);
      });
      if (now < s.T) line(ctx, [[X(now), top - 6], [X(now), h - 8]], C.mid, 1);
    },
    still: 6,
  };

  /* S4: half the weights removed, the rest repaired */
  const pruning = {
    init() { const r = rng(404), v = []; for (let i = 0; i < 320; i++) v.push(Math.abs(gauss(r))); return { v, d: v.map(() => gauss(r) * 0.18), cuts: {} }; },
    draw(ctx, w, h, t, s) {
      // about 160 weights, laid out to fit the plate's shape; the median magnitude is the pruning threshold
      const aw = w - 30, ah = h - 46, cols = clamp(Math.round(Math.sqrt((160 * aw) / ah)), 8, 26), rows = clamp(Math.round(160 / cols), 5, 12), N = cols * rows;
      const cell = Math.min(aw / cols, ah / rows), ox = (w - cols * cell) / 2, oy = 26;
      if (!s.cuts[N]) s.cuts[N] = s.v.slice(0, N).sort((a, b) => a - b)[Math.floor(N / 2)];
      const cut = s.cuts[N];
      const ph = t % 7, pruned = ph > 2, repair = clamp((ph - 3.6) / 1.4, 0, 1);
      s.v.slice(0, N).forEach((m, i) => {
        const x = ox + (i % cols) * cell, y = oy + ((i / cols) | 0) * cell;
        if (pruned && m < cut) { ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3); return; }
        const a = clamp(0.15 + 0.32 * m + repair * s.d[i], 0.08, 0.95);
        ctx.fillStyle = repair > 0 && pruned ? `rgba(212,110,84,${a})` : `rgba(232,230,225,${a})`;
        ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      });
      mono(ctx, 10, pruned ? C.chalk : C.dust);
      ctx.fillText(!pruned ? 'dense weights' : repair > 0 ? 'local repair of what is left' : '50% of weights removed', ox, 16);
    },
  };

  /* S5: rooms and days, uncertain durations, overtime in chalk */
  const surgery = {
    init() { const r = rng(505), plan = []; for (let room = 0; room < 3; room++) for (let d = 0; d < 5; d++) { const ops = []; let x = 0; const n = 2 + Math.floor(r() * 2); for (let k = 0; k < n; k++) { const len = 0.22 + r() * 0.16; ops.push(len); x += len; } plan.push({ room, d, ops }); } return { plan, r: rng(5050), noise: [], at: -9 }; },
    draw(ctx, w, h, t, s) {
      if (t - s.at > 1.5) { s.noise = s.plan.map((p) => p.ops.map(() => Math.exp(gauss(s.r) * 0.25))); s.at = t; }
      const L = 30, R = w - 10, top = 30, rowH = (h - top - 12) / 3, dayW = (R - L) / 5;
      mono(ctx, 9.5, C.dust);
      for (let d = 0; d < 5; d++) ctx.fillText(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][d], L + d * dayW + 4, 16);
      for (let room = 0; room < 3; room++) ctx.fillText(`OR${room + 1}`, 2, top + room * rowH + rowH / 2 + 3);
      s.plan.forEach((p, idx) => {
        const x0 = L + p.d * dayW + 3, y = top + p.room * rowH + rowH * 0.25, hgt = rowH * 0.5, scale = (dayW - 10) / 1.15, end = x0 + scale;
        line(ctx, [[end, y - 4], [end, y + hgt + 4]], C.soft, 1, [2, 2]);
        let x = x0;
        p.ops.forEach((len, k) => { const real = len * s.noise[idx][k], wv = real * scale;
          ctx.fillStyle = C.mid; ctx.fillRect(x, y, Math.min(wv, Math.max(0, end - x)) - 1.5, hgt);
          if (x + wv > end) { const o0 = Math.max(x, end); ctx.fillStyle = C.chalk; ctx.fillRect(o0, y, x + wv - o0 - 1.5, hgt); }
          x += wv; });
      });
    },
  };

  /* S9: net flow around a ring of clusters */
  const markov = {
    init() { const r = rng(909), dots = [], parts = []; for (let c = 0; c < 3; c++) for (let k = 0; k < 16; k++) dots.push({ c, a: gauss(r) * 0.28, rr: gauss(r) * 0.06 }); for (let k = 0; k < 26; k++) parts.push({ a0: r() * Math.PI * 2, sp: 0.35 + r() * 0.3, back: r() < 0.22, rr: gauss(r) * 0.04 }); return { dots, parts }; },
    draw(ctx, w, h, t, s) {
      const cx = w / 2, cy = h / 2 + 4, R = Math.min(w, h) * 0.32;
      const P = (a, rr = 0) => [cx + Math.cos(a) * R * (1 + rr), cy + Math.sin(a) * R * (1 + rr)];
      for (let c = 0; c < 3; c++) { const a0 = -Math.PI / 2 + (c * 2 * Math.PI) / 3 + 0.35, a1 = a0 + (2 * Math.PI) / 3 - 0.7;
        const pts = []; for (let u = 0; u <= 1; u += 0.05) pts.push(P(a0 + (a1 - a0) * u, 0.18)); line(ctx, pts, C.chalkSoft, 1.4);
        const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 3], ang = Math.atan2(hy - py, hx - px);
        ctx.fillStyle = C.chalk; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 7 * Math.cos(ang - 0.4), hy - 7 * Math.sin(ang - 0.4)); ctx.lineTo(hx - 7 * Math.cos(ang + 0.4), hy - 7 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
        const ins = []; for (let u = 0; u <= 1; u += 0.05) ins.push(P(a1 - (a1 - a0) * u, -0.2)); line(ctx, ins, C.faint, 1, [2, 4]); }
      s.dots.forEach((d) => { const a = -Math.PI / 2 + (d.c * 2 * Math.PI) / 3 + d.a; const [x, y] = P(a, d.rr); ctx.fillStyle = C.mid; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); });
      s.parts.forEach((p) => { const a = p.a0 + (p.back ? -1 : 1) * p.sp * t; const [x, y] = P(a, p.rr); ctx.fillStyle = p.back ? C.dust : C.chalk; ctx.beginPath(); ctx.arc(x, y, p.back ? 1.6 : 2.2, 0, 7); ctx.fill(); });
      mono(ctx, 9.5, C.dust); ctx.fillText('three clusters, net flow one way round', 12, 16);
    },
  };

  const ART = { abtest, bandit, steiner, conflict, pump, timetable, crew, wind, cargo, pruning, surgery, markov };

  function mount(root) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = [...root.querySelectorAll('canvas[data-art]')].map((cv) => ({ cv, art: ART[cv.dataset.art], visible: false }));
    items.forEach((it) => { it.state = it.art.init(); });
    const io = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((i) => i.cv === e.target); if (it) it.visible = e.isIntersecting; }), { rootMargin: '80px' });
    items.forEach((it) => io.observe(it.cv));
    const paint = (it, t) => {
      const r = it.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (it.cv.width !== w * dpr || it.cv.height !== h * dpr) { it.cv.width = w * dpr; it.cv.height = h * dpr; }
      const ctx = it.cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      it.art.draw(ctx, w, h, t, it.state);
    };
    if (reduce) {
      const still = () => items.forEach((it) => paint(it, it.art.still ?? 5.9));
      still(); window.addEventListener('resize', still);
      return;
    }
    const t0 = performance.now(); let last = 0;
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (now - last < 33) return; last = now;
      const t = (now - t0) / 1000;
      items.forEach((it) => { if (it.visible) paint(it, t); });
    };
    items.forEach((it) => paint(it, 0));
    requestAnimationFrame(loop);
  }

  return { mount, ART };
})();
