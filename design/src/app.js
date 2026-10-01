/* Page wiring: rooms, copy buttons, timeline filter, exhibit controls. */
(() => {
  const $ = (s) => document.querySelector(s);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- copy email ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy');
      const done = (label) => {
        const old = btn.dataset.label || btn.textContent;
        btn.dataset.label = old;
        btn.textContent = label;
        setTimeout(() => (btn.textContent = old), 1800);
      };
      const selectFallback = () => {
        const target = btn.id === 'copy-1' ? $('#email-1') : $('#email-2');
        const r = document.createRange();
        r.selectNodeContents(target);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        done('Selected, press Ctrl+C');
      };
      try {
        navigator.clipboard.writeText(text).then(() => done('Copied'), selectFallback);
      } catch (e) {
        selectFallback();
      }
    });
  });

  /* ---------- timeline filter ---------- */
  const chips = document.querySelectorAll('.chip');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      document.querySelectorAll('.tl li').forEach((li) => {
        li.hidden = !(f === 'all' || li.dataset.cat === f);
      });
    });
  });

  /* ---------- 2D pieces ---------- */
  Pieces2D.uset($('#fig-uset'));
  Pieces2D.zigzag($('#zigzag'), $('#zz-read'), $('#zz-mode'));
  Pieces2D.roof($('#roof'), $('#roof-read'), $('#roof-new'));

  /* ---------- studies: live sketches, and keyboard access to the drawers on small screens ---------- */
  StudyArt.mount($('#studies'));
  const drawers = document.querySelectorAll('.sgrid');
  const markDrawers = () => drawers.forEach((g) => {
    if (g.scrollWidth > g.clientWidth + 2) {
      g.tabIndex = 0; g.setAttribute('role', 'region'); g.setAttribute('aria-label', g.dataset.label);
    } else {
      g.removeAttribute('tabindex'); g.removeAttribute('role'); g.removeAttribute('aria-label');
    }
  });
  markDrawers();
  window.addEventListener('resize', markDrawers);

  /* ---------- the Integer Hull room ---------- */
  let hull = null;
  const fmt = (x) => '(' + x.map((t) => (Math.abs(t - Math.round(t)) < 1e-6 ? String(Math.round(t)) : t.toFixed(2))).join(', ') + ')';

  function buildTicks(info) {
    const ticks = $('#ticks');
    ticks.innerHTML = '';
    for (let k = 1; k <= info.total; k++) {
      const t = document.createElement('div');
      t.className = 'tick' + (k === info.solvedAt ? ' solve' : '');
      t.style.left = (k / info.total) * 100 + '%';
      ticks.appendChild(t);
    }
    const scrub = $('#scrub');
    scrub.max = String(info.total);
    const leg = $('#legend-solved');
    leg.style.position = 'absolute';
    leg.style.left = (info.solvedAt / info.total) * 100 + '%';
    leg.style.transform = 'translateX(-50%)';
    leg.parentElement.style.position = 'relative';
  }

  let lastTotal = -1, lastSolved = -1;
  function render(info) {
    if (info.total !== lastTotal || info.solvedAt !== lastSolved) {
      buildTicks(info);
      lastTotal = info.total;
      lastSolved = info.solvedAt;
    }
    const pct = (info.step / info.total) * 100;
    $('#scrub').value = String(info.step);
    $('#fill').style.width = pct + '%';
    $('#knob').style.left = pct + '%';
    $('#readout').innerHTML =
      `<span class="phase">${info.phase}</span>` +
      `<span>Cut <b>${info.step}</b> of ${info.total}</span>` +
      `<span>LP bound <b>${info.z.toFixed(2)}</b></span>` +
      `<span>Best integer <b>${info.zIP}</b></span>` +
      `<span>Gap <b>${info.gap * 100 < 1 && info.gap > 0 ? (info.gap * 100).toFixed(2) : (info.gap * 100).toFixed(1)}%</b></span>`;
    $('#opt-label').innerHTML = info.integral
      ? `<b>Optimum</b> ${fmt(info.x)}, integral`
      : `<b>LP optimum</b> ${fmt(info.x)}`;
    $('#play').textContent = hull && hull.isPlaying() && info.step < info.total ? 'Pause' : info.step >= info.total ? 'Replay' : 'Play';
  }

  function enterRoom() {
    if (!hull) {
      if (typeof THREE === 'undefined') { $('#nogl').style.display = 'grid'; return; }
      hull = HullScene.create($('#hull-stage'), { label: $('#opt-label'), reducedMotion: reduceMotion });
      if (!hull) { $('#nogl').style.display = 'grid'; return; }
      hull.on(render);
      $('#play').addEventListener('click', () => {
        const i = hull.info();
        if (hull.isPlaying() && i.step < i.total) hull.pause();
        else hull.play();
        render(hull.info());
      });
      $('#scrub').addEventListener('input', (e) => hull.setStep(+e.target.value));
      $('#newblock').addEventListener('click', () => hull.newBlock());
    } else {
      hull.setRunning(true);
      hull.resize();
    }
  }

  /* ---------- rooms (bare #anchors only) ---------- */
  function route() {
    const room = location.hash === '#integer-hull';
    const was = document.body.dataset.view;
    const apply = () => {
      document.body.dataset.view = room ? 'exhibit' : 'home';
      if (room) enterRoom();
      else if (hull) hull.setRunning(false);
      if (!room && was === 'exhibit') {
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView();
      }
    };
    if (document.startViewTransition && was && was !== (room ? 'exhibit' : 'home') && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.view === 'exhibit') location.hash = '#pieces';
  });
  route();
})();
