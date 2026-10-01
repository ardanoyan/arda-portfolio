/* The 2D pieces and figures: Zigzag (Frank-Wolfe), Roof Packing, and the uncertainty-set figure. */
const Pieces2D = (() => {
  const COL = { stone: '#e8e6e1', dust: '#a19f9a', rule: '#26292c', chalk: '#d46e54', module: '#1a1f26' };
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fitCanvas(cv) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function whenVisible(el, onChange) {
    const io = new IntersectionObserver((es) => onChange(es[0].isIntersecting), { threshold: 0.05 });
    io.observe(el);
  }

  /* ---------------- Zigzag: Frank-Wolfe with and without away steps ---------------- */
  function zigzag(cv, readEl, modeBtn) {
    const V = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (i % 2 ? 0.12 : -0.08);
      const r = 0.62 + ((i * 37) % 11) / 60;
      V.push([Math.cos(a) * r * 1.18, Math.sin(a) * r]);
    }
    let away = false, target = null, inside = false, raf = 0, on = false, t0 = performance.now();
    const K = 40;

    function run(t) {
      const g = (x) => [x[0] - t[0], x[1] - t[1]];
      const dp = (a, b) => a[0] * b[0] + a[1] * b[1];
      let x = V[0].slice();
      const S = new Map([[0, 1]]);
      const path = [x.slice()];
      let gap = 0, lastV = 0;
      for (let k = 0; k < K; k++) {
        const gr = g(x);
        let s = 0, best = Infinity;
        V.forEach((v, i) => { const q = dp(gr, v); if (q < best) { best = q; s = i; } });
        const dFW = [V[s][0] - x[0], V[s][1] - x[1]];
        gap = -dp(gr, dFW);
        if (gap < 1e-12) break;
        let d = dFW, gmax = 1, isAway = false, a = -1;
        if (away) {
          let worst = -Infinity;
          for (const [i] of S) { const q = dp(gr, V[i]); if (q > worst) { worst = q; a = i; } }
          const dA = [x[0] - V[a][0], x[1] - V[a][1]];
          const wa = S.get(a);
          if (-dp(gr, dA) > gap && wa < 1 - 1e-12) { d = dA; gmax = wa / (1 - wa); isAway = true; }
        }
        const dd = dp(d, d);
        if (dd < 1e-16) break;
        const gam = Math.max(0, Math.min(gmax, -dp(gr, d) / dd));
        if (!isAway) {
          for (const [i, w] of S) S.set(i, w * (1 - gam));
          S.set(s, (S.get(s) || 0) + gam);
          if (gam >= 1 - 1e-12) { S.clear(); S.set(s, 1); }
        } else {
          for (const [i, w] of S) S.set(i, w * (1 + gam));
          S.set(a, S.get(a) - gam);
          if (gam >= gmax - 1e-12) S.delete(a);
        }
        x = [x[0] + gam * d[0], x[1] + gam * d[1]];
        for (const [i, w] of S) if (w < 1e-14) S.delete(i);
        path.push(x.slice());
        lastV = isAway ? a : s;
      }
      return { path, gap, lastV };
    }

    function draw(now) {
      const { ctx, w, h } = fitCanvas(cv);
      const sc = Math.min(w, h) * 0.42, cx = w / 2, cy = h * 0.46;
      const P = (p) => [cx + p[0] * sc, cy + p[1] * sc];
      if (!inside || !target) {
        const tt = reduce() ? 0 : (now - t0) / 1000;
        target = [Math.cos(tt * 0.31) * 1.05, Math.sin(tt * 0.47) * 0.62 - 0.05];
      }
      const { path, gap, lastV } = run(target);
      ctx.clearRect(0, 0, w, h);
      // level sets of the objective, clipped to the polygon
      ctx.save();
      ctx.beginPath();
      V.forEach((v, i) => { const [px, py] = P(v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.closePath();
      ctx.clip();
      const [tx, ty] = P(target);
      ctx.strokeStyle = 'rgba(232,230,225,0.08)';
      ctx.lineWidth = 1;
      for (let r = 14; r < Math.max(w, h) * 1.5; r += 16) { ctx.beginPath(); ctx.arc(tx, ty, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      // polygon
      ctx.strokeStyle = COL.stone; ctx.lineWidth = 1.2;
      ctx.beginPath();
      V.forEach((v, i) => { const [px, py] = P(v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = COL.stone;
      V.forEach((v) => { const [px, py] = P(v); ctx.fillRect(px - 2, py - 2, 4, 4); });
      // last oracle answer
      const last = P(path[path.length - 1]);
      const lv = P(V[lastV]);
      ctx.strokeStyle = 'rgba(161,159,154,0.45)'; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(lv[0], lv[1]); ctx.stroke();
      ctx.setLineDash([]);
      // path
      ctx.strokeStyle = COL.chalk; ctx.lineWidth = 1.3;
      ctx.beginPath();
      path.forEach((p, i) => { const [px, py] = P(p); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
      ctx.fillStyle = COL.stone;
      path.forEach((p) => { const [px, py] = P(p); ctx.beginPath(); ctx.arc(px, py, 1.6, 0, Math.PI * 2); ctx.fill(); });
      // target
      ctx.strokeStyle = COL.chalk; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(tx, ty, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx - 10, ty); ctx.lineTo(tx + 10, ty); ctx.moveTo(tx, ty - 10); ctx.lineTo(tx, ty + 10); ctx.stroke();
      readEl.textContent = `${path.length - 1} steps · gap ${gap < 1e-6 ? '< 1e-6' : gap.toExponential(1)}`;
    }

    function loop(now) { if (!on) return; draw(now); raf = requestAnimationFrame(loop); }
    whenVisible(cv, (v) => { on = v; cancelAnimationFrame(raf); if (v) raf = requestAnimationFrame(loop); });
    cv.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      const sc = Math.min(r.width, r.height) * 0.42;
      target = [(e.clientX - r.left - r.width / 2) / sc, (e.clientY - r.top - r.height * 0.46) / sc];
      inside = true;
      if (reduce()) draw(performance.now());
    });
    cv.addEventListener('pointerleave', () => { inside = false; t0 = performance.now(); });
    modeBtn.addEventListener('click', () => {
      away = !away;
      modeBtn.setAttribute('aria-pressed', String(away));
      modeBtn.textContent = away ? 'Away steps: on' : 'Away steps: off';
      draw(performance.now());
    });
    draw(performance.now());
  }

  /* ---------------- Roof Packing: grid-offset search ---------------- */
  function roof(cv, readEl, btn) {
    const MOD = { w: 1.134, h: 1.722, gap: 0.02, wp: 430 };
    let seed = 3, layout = null, search = null, raf = 0, on = false;
    const rand = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    function makeRoof() {
      const r = rand(seed * 7919 + 1);
      const W = 10.5 + r() * 3.5, Dp = 5.6 + r() * 1.8;
      const s1 = r() < 0.25 ? 0 : 0.6 + r() * 2.4, s2 = r() < 0.25 ? 0 : 0.6 + r() * 2.4;
      const poly = [[0, 0], [W, 0], [W - s1, Dp], [s2, Dp]];
      const inset = offsetConvex(poly, 0.5);
      const ow = 0.75 + r() * 0.45, oh = 0.75 + r() * 0.7;
      const ox = 1.5 + r() * (W - 3 - ow), oy = 1.0 + r() * (Dp - 2 - oh);
      return { poly, inset, obs: [ox, oy, ox + ow, oy + oh], W, D: Dp };
    }

    function offsetConvex(poly, s) {
      const n = poly.length, lines = [];
      for (let i = 0; i < n; i++) {
        const a = poly[i], b = poly[(i + 1) % n];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        const nx = -dy / L, ny = dx / L; // inward normal for counter-clockwise polygons
        lines.push({ p: [a[0] + nx * s, a[1] + ny * s], d: [dx, dy] });
      }
      const out = [];
      for (let i = 0; i < n; i++) {
        const l1 = lines[(i + n - 1) % n], l2 = lines[i];
        const den = l1.d[0] * l2.d[1] - l1.d[1] * l2.d[0];
        const t = ((l2.p[0] - l1.p[0]) * l2.d[1] - (l2.p[1] - l1.p[1]) * l2.d[0]) / den;
        out.push([l1.p[0] + l1.d[0] * t, l1.p[1] + l1.d[1] * t]);
      }
      return out;
    }

    function insideConvex(poly, p) {
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < -1e-9) return false;
      }
      return true;
    }

    function place(R, ox, oy) {
      const cw = MOD.w + MOD.gap, ch = MOD.h + MOD.gap, cl = 0.3;
      const o = R.obs, mods = [];
      for (let y = oy; y + MOD.h <= R.D; y += ch)
        for (let x = ox; x + MOD.w <= R.W; x += cw) {
          const c = [[x, y], [x + MOD.w, y], [x + MOD.w, y + MOD.h], [x, y + MOD.h]];
          if (!c.every((p) => insideConvex(R.inset, p))) continue;
          if (x < o[2] + cl && x + MOD.w > o[0] - cl && y < o[3] + cl && y + MOD.h > o[1] - cl) continue;
          mods.push([x, y]);
        }
      return mods;
    }

    function startSearch() {
      const R = makeRoof();
      const trials = [];
      for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) trials.push([(i / 16) * (MOD.w + MOD.gap), (j / 16) * (MOD.h + MOD.gap)]);
      let best = null;
      for (const [ox, oy] of trials) {
        const m = place(R, ox, oy);
        if (!best || m.length > best.mods.length) best = { mods: m, ox, oy };
      }
      layout = { R, best };
      search = { i: 0, trials, t0: performance.now(), done: reduce() };
    }

    function draw(now) {
      const { ctx, w, h } = fitCanvas(cv);
      const { R, best } = layout;
      const pad = 26, sc = Math.min((w - pad * 2) / R.W, (h - pad * 2 - 34) / R.D);
      const ox0 = (w - R.W * sc) / 2, oy0 = pad + (h - pad * 2 - 34 - R.D * sc) / 2 + R.D * sc;
      const P = (p) => [ox0 + p[0] * sc, oy0 - p[1] * sc];
      ctx.clearRect(0, 0, w, h);
      let mods = best.mods, label;
      if (!search.done) {
        const k = Math.min(search.trials.length - 1, Math.floor((now - search.t0) / 7));
        const [tx, ty] = search.trials[k];
        mods = place(R, tx, ty);
        label = `offset ${k + 1}/256 · ${mods.length} fit`;
        if (k >= search.trials.length - 1) { search.done = true; search.doneAt = now; }
      }
      if (search.done) label = `${best.mods.length} modules · ${((best.mods.length * MOD.wp) / 1000).toFixed(1)} kWp`;
      // roof outline
      ctx.strokeStyle = COL.stone; ctx.lineWidth = 1.2;
      ctx.beginPath(); R.poly.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke();
      // setback
      ctx.strokeStyle = 'rgba(161,159,154,0.6)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); R.inset.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
      // chimney, hatched
      const [a, b] = [P([R.obs[0], R.obs[3]]), P([R.obs[2], R.obs[1]])];
      ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
      ctx.strokeStyle = 'rgba(232,230,225,0.5)';
      for (let x = a[0] - 40; x < b[0] + 40; x += 5) { ctx.beginPath(); ctx.moveTo(x, b[1]); ctx.lineTo(x + 40, a[1] - 0); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = COL.stone; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      // modules
      const settled = search.done;
      for (const [x, y] of mods) {
        const [px, py] = P([x, y + MOD.h]);
        const mw = MOD.w * sc, mh = MOD.h * sc;
        ctx.fillStyle = COL.module; ctx.fillRect(px, py, mw, mh);
        ctx.strokeStyle = settled ? 'rgba(232,230,225,0.7)' : 'rgba(232,230,225,0.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, mw - 1, mh - 1);
        ctx.strokeStyle = 'rgba(232,230,225,0.14)';
        ctx.beginPath(); ctx.moveTo(px + mw / 2, py + 2); ctx.lineTo(px + mw / 2, py + mh - 2);
        for (let k = 1; k < 4; k++) { ctx.moveTo(px + 2, py + (mh * k) / 4); ctx.lineTo(px + mw - 2, py + (mh * k) / 4); }
        ctx.stroke();
      }
      // eave label
      ctx.fillStyle = COL.dust; ctx.font = '11px "IBM Plex Mono", monospace';
      const e = P([0, 0]);
      ctx.fillText(`eave ${R.W.toFixed(1)} m · setback 0.5 m`, e[0], e[1] + 18);
      readEl.textContent = label;
    }

    function loop(now) {
      if (!on) return;
      draw(now);
      if (!search.done || now - (search.doneAt || 0) < 100) raf = requestAnimationFrame(loop);
    }
    whenVisible(cv, (v) => { on = v; cancelAnimationFrame(raf); if (v) raf = requestAnimationFrame(loop); });
    btn.addEventListener('click', () => { seed++; startSearch(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    window.addEventListener('resize', () => layout && draw(performance.now()));
    startSearch();
  }

  /* ---------------- Uncertainty set (schematic) ---------------- */
  function uset(cv) {
    function draw() {
      const { ctx, w, h } = fitCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const pad = { l: 38, r: 22, t: 22, b: 34 };
      const bx = [0, 0.08], ay = [0, 0.26];
      const X = (b) => pad.l + ((b - bx[0]) / (bx[1] - bx[0])) * (w - pad.l - pad.r);
      const Y = (a) => h - pad.b - ((a - ay[0]) / (ay[1] - ay[0])) * (h - pad.t - pad.b);
      // axes
      ctx.strokeStyle = COL.dust; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(0), Y(0.26)); ctx.lineTo(X(0), Y(0)); ctx.lineTo(X(0.08), Y(0)); ctx.stroke();
      ctx.fillStyle = COL.stone; ctx.font = 'italic 15px "STIX Two Text", "Times New Roman", serif';
      ctx.fillText('β', X(0.08) - 8, Y(0) + 22);
      ctx.fillText('α', X(0) - 22, Y(0.26) + 10);
      // ratio bounds through the origin
      const r1 = 2.5, r2 = 5;
      ctx.strokeStyle = 'rgba(212,110,84,0.85)'; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0.08), Y(r1 * 0.08)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0.052), Y(r2 * 0.052)); ctx.stroke();
      ctx.setLineDash([]);
      // box
      const box = [[0.02, 0.08], [0.06, 0.08], [0.06, 0.2], [0.02, 0.2]];
      ctx.strokeStyle = 'rgba(161,159,154,0.7)'; ctx.setLineDash([3, 4]);
      ctx.beginPath(); box.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
      // the set: box ∩ {2.5β <= α <= 5β}
      const poly = [[0.032, 0.08], [0.06, 0.15], [0.06, 0.2], [0.04, 0.2], [0.02, 0.1], [0.02, 0.08]];
      ctx.save();
      ctx.beginPath(); poly.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(232,230,225,0.16)';
      for (let x = -h; x < w + h; x += 7) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = COL.stone; ctx.lineWidth = 1.3;
      ctx.beginPath(); poly.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.stroke();
      // nominal and worst case
      ctx.strokeStyle = COL.stone; ctx.beginPath(); ctx.arc(X(0.042), Y(0.14), 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = COL.chalk; ctx.beginPath(); ctx.arc(X(0.02), Y(0.1), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '11px "IBM Plex Mono", monospace'; ctx.fillStyle = COL.dust;
      ctx.fillText('nominal', X(0.042) + 9, Y(0.14) + 4);
      ctx.fillStyle = COL.chalk; ctx.fillText('worst case', X(0.02) + 9, Y(0.1) - 8);
      ctx.fillStyle = COL.dust; ctx.fillText('ratio bounds', X(0.058) + 2, Y(0.145) + 16);
    }
    draw();
    new ResizeObserver(draw).observe(cv);
  }

  return { zigzag, roof, uset };
})();
