/* Integer Hull: the WebGL room (three.js r128, global THREE). */
const HullScene = (() => {
  const PRESETS = [[19,1],[23,24],[60,5],[63,1],[28,10],[32,7],[46,10],[21,12],[35,12],[68,18],[67,18],[25,19],[41,21],[59,24],[65,30],[58,37],[61,38],[15,43],[30,43],[42,47],[53,49],[69,51],[7,56],[51,57],[29,58],[3,61],[6,62],[14,67],[20,69],[52,71]];

  /* 3D simplex noise: Ian McEwan, Ashima Arts (MIT licence). */
  const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float f=0.0; float a=0.5; for(int i=0;i<5;i++){ f+=a*snoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; } return f; }
vec3 marble(vec3 p){
  vec3 q=p*1.1;
  float t=dot(q,vec3(0.64,0.46,0.30))*3.0+2.4*fbm(q*0.85);
  float vein=1.0-smoothstep(0.0,0.09,abs(sin(t)));
  float t2=dot(q,vec3(-0.22,0.70,0.56))*5.6+1.6*fbm(q*1.6+11.0);
  float vein2=1.0-smoothstep(0.0,0.035,abs(sin(t2)));
  float cloud=fbm(q*0.5+4.0)*0.5+0.5;
  float soft=1.0-smoothstep(0.0,0.42,abs(sin(t*0.5+0.7)));
  vec3 base=mix(vec3(0.955,0.952,0.945),vec3(0.84,0.85,0.865),smoothstep(0.2,0.95,cloud));
  vec3 veinCol=vec3(0.45,0.50,0.57);
  base=mix(base,vec3(0.80,0.82,0.85),soft*0.22);
  base=mix(base,veinCol,vein*0.66);
  base=mix(base,veinCol*0.92,vein2*0.32);
  return base;
}`;

  function marbleMaterial(transparent) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0.0, transparent: !!transparent });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObj;\n' + NOISE)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= marble(vObj);');
    };
    return m;
  }

  const ease = {
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
  };
  const clamp01 = (t) => Math.max(0, Math.min(1, t));

  function create(host, opts = {}) {
    const reduce = !!opts.reducedMotion;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.97;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
    camera.position.set(0, 0.7, 9.4);
    camera.lookAt(0, 0.05, 0);
    scene.add(new THREE.HemisphereLight(0xdde5ee, 0x15171a, 0.42));
    const key = new THREE.DirectionalLight(0xfff2e4, 1.32);
    key.position.set(-3.4, 4.8, 4.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xbdd0e6, 1.25);
    rim.position.set(4.6, 1.4, -5.2);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.22);
    fill.position.set(2.6, -3, 4.2);
    scene.add(fill);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const C = { chalk: 0xd46e54, stone: 0xe8e6e1 };
    const bodyMat = marbleMaterial(false);
    const body = new THREE.Mesh(new THREE.BufferGeometry(), bodyMat);
    pivot.add(body);

    // round point sprite for the lattice
    const dot = document.createElement('canvas');
    dot.width = dot.height = 32;
    const dctx = dot.getContext('2d');
    dctx.fillStyle = '#fff';
    dctx.beginPath();
    dctx.arc(16, 16, 13, 0, Math.PI * 2);
    dctx.fill();
    const dotTex = new THREE.CanvasTexture(dot);

    let inst = null, T = null, geos = [], edgeGeos = [], latticePts = null, ghost = null, hullDots = null;
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x23262a, transparent: true, opacity: 0.18 });
    const edges = new THREE.LineSegments(new THREE.BufferGeometry(), edgeMat);
    edges.scale.setScalar(1.0015);
    pivot.add(edges);
    const fadeUniforms = { uNear: { value: 8.7 }, uFar: { value: 9.7 } };
    let step = 0, anim = null, playing = !reduce, lastAdvance = 0;
    const listeners = [];
    const emit = () => listeners.forEach((f) => f(info()));

    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: C.chalk }));
    pivot.add(marker);
    const markerTarget = new THREE.Vector3();

    const cutGroup = new THREE.Group();
    pivot.add(cutGroup);
    const tubeGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 6, 1, true);
    const tubeMat = new THREE.MeshBasicMaterial({ color: C.chalk, transparent: true });
    let tubes = [];
    let chip = null;

    function geometryFrom(F) {
      const pos = [], nor = [];
      for (const f of F) {
        const P = f.pts.map(T);
        for (let i = 1; i + 1 < P.length; i++) {
          pos.push(...P[0], ...P[i], ...P[i + 1]);
          nor.push(...f.n, ...f.n, ...f.n);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.computeBoundingSphere();
      return g;
    }

    function load(presetIndex) {
      const [s, a] = PRESETS[((presetIndex % PRESETS.length) + PRESETS.length) % PRESETS.length];
      inst = IH.instance(s, a);
      const V0 = inst.states[0].V;
      const ctr = IH.centroid(V0);
      let r = 0;
      for (const v of V0) r = Math.max(r, IH.len(IH.sub(v, ctr)));
      const sc = 1.32 / r;
      T = (p) => [(p[0] - ctr[0]) * sc, (p[1] - ctr[1]) * sc, (p[2] - ctr[2]) * sc];
      inst.scale = sc;
      geos.forEach((g) => g.dispose());
      edgeGeos.forEach((g) => g.dispose());
      geos = inst.states.map((st) => geometryFrom(st.F));
      edgeGeos = geos.map((g) => new THREE.EdgesGeometry(g, 1));

      if (latticePts) { pivot.remove(latticePts); latticePts.geometry.dispose(); }
      const lp = [], lc = [];
      for (let x = -1; x <= 6; x++) for (let y = -1; y <= 6; y++) for (let z = -1; z <= 6; z++) {
        const q = T([x, y, z]);
        const dist = Math.hypot(q[0], q[1], q[2]);
        if (dist > 2.55) continue;
        lp.push(...q);
        const k = 0.75 * Math.pow(1 - dist / 2.6, 0.9) + 0.05;
        lc.push(0.62 * k, 0.65 * k, 0.69 * k);
      }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
      lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
      const pm = new THREE.PointsMaterial({ size: 0.036, map: dotTex, vertexColors: true, transparent: true, alphaTest: 0.4, sizeAttenuation: true, depthWrite: false });
      pm.onBeforeCompile = (sh) => {
        sh.uniforms.uNear = fadeUniforms.uNear;
        sh.uniforms.uFar = fadeUniforms.uFar;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uNear; uniform float uFar; varying float vFade;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvFade = smoothstep(uNear, uFar, -mvPosition.z);');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vFade;')
          .replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a *= vFade;\n#include <premultiplied_alpha_fragment>');
      };
      latticePts = new THREE.Points(lg, pm);
      pivot.add(latticePts);

      if (ghost) { pivot.remove(ghost); ghost.geometry.dispose(); }
      const eg = new THREE.EdgesGeometry(geos[0], 1);
      ghost = new THREE.LineSegments(eg, new THREE.LineDashedMaterial({ color: C.stone, dashSize: 0.05, gapSize: 0.045, transparent: true, opacity: 0.0 }));
      ghost.scale.setScalar(1.002);
      ghost.computeLineDistances();
      pivot.add(ghost);

      if (hullDots) { pivot.remove(hullDots); }
      hullDots = new THREE.Group();
      const last = inst.states[inst.states.length - 1];
      const dg = new THREE.SphereGeometry(0.024, 12, 8);
      const dm = new THREE.MeshBasicMaterial({ color: C.chalk, transparent: true, opacity: 0 });
      for (const v of last.V) {
        const m = new THREE.Mesh(dg, dm);
        m.position.set(...T(v));
        hullDots.add(m);
      }
      pivot.add(hullDots);
      clearAnim();
      setStep(reduce ? inst.states.length - 1 : 0, true);
    }

    function clearAnim() {
      anim = null;
      tubes.forEach((t) => cutGroup.remove(t));
      tubes = [];
      if (chip) { pivot.remove(chip); chip.geometry.dispose(); chip.material.dispose(); chip = null; }
    }

    function sectionPolygon(k) {
      const cut = inst.states[k].cut;
      const nl = IH.len(cut.n);
      const nu = IH.mul(cut.n, 1 / nl);
      const f = inst.states[k].F.find((f) => IH.dot(f.n, nu) > 1 - 1e-6 && Math.abs(f.d - cut.d / nl) < 1e-6);
      return f ? f.pts : null;
    }

    function buildTubes(k) {
      const pts = sectionPolygon(k);
      if (!pts) return [];
      const g = IH.centroid(inst.states[k - 1].V);
      const P = pts.map((p) => T(IH.add(p, IH.mul(IH.sub(p, g), 0.006))));
      const segs = [];
      let total = 0;
      for (let i = 0; i < P.length; i++) {
        const a = new THREE.Vector3(...P[i]);
        const b = new THREE.Vector3(...P[(i + 1) % P.length]);
        const len = a.distanceTo(b);
        const m = new THREE.Mesh(tubeGeo, tubeMat);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        segs.push({ m, a, b, len, start: total });
        total += len;
        cutGroup.add(m);
      }
      segs.forEach((s) => (s.total = total));
      return segs;
    }

    function drawTubes(segs, p) {
      for (const s of segs) {
        const frac = clamp01((p * s.total - s.start) / s.len);
        s.m.visible = frac > 0.001;
        const end = s.a.clone().lerp(s.b, frac);
        s.m.position.copy(s.a.clone().add(end).multiplyScalar(0.5));
        s.m.scale.set(1, Math.max(1e-4, s.len * frac), 1);
      }
    }

    function chipMesh(k) {
      const prev = inst.states[k - 1];
      const cut = inst.states[k].cut;
      const H = prev.H.concat([{ n: cut.n.map((x) => -x), d: -cut.d }]);
      const V = IH.vertices(H);
      if (V.length < 4) return null;
      const F = IH.faces(H, V);
      const m = new THREE.Mesh(geometryFrom(F), marbleMaterial(true));
      const nl = IH.len(cut.n);
      m.userData.dir = new THREE.Vector3(cut.n[0] / nl, cut.n[1] / nl, cut.n[2] / nl);
      m.userData.axis = new THREE.Vector3().crossVectors(m.userData.dir, new THREE.Vector3(0, 1, 0)).normalize();
      if (!isFinite(m.userData.axis.x) || m.userData.axis.lengthSq() < 0.01) m.userData.axis.set(1, 0, 0);
      return m;
    }

    function setStep(k, silent) {
      clearAnim();
      step = Math.max(0, Math.min(inst.states.length - 1, k));
      body.geometry = geos[step];
      edges.geometry = edgeGeos[step];
      markerTarget.set(...T(inst.states[step].opt.x));
      marker.position.copy(markerTarget);
      ghost.material.opacity = step > 0 ? 0.2 : 0;
      setHullDots(step === inst.states.length - 1 ? 1 : 0);
      if (!silent || true) emit();
    }

    function setHullDots(o) {
      hullDots.children.forEach((d) => (d.material.opacity = o));
    }

    function next() {
      if (!inst) return;
      if (anim) finishAnim();
      if (step >= inst.states.length - 1) return false;
      const k = step + 1;
      if (reduce) { setStep(k); return true; }
      anim = { k, t0: performance.now(), swapped: false, tubes: buildTubes(k) };
      tubes = anim.tubes.map((s) => s.m);
      return true;
    }

    function finishAnim() {
      const k = anim.k;
      clearAnim();
      setStep(k);
    }

    const D = { mark: 700, hold: 220, slice: 1300, fade: 450 };
    function tickAnim(now) {
      if (!anim) return;
      const t = now - anim.t0;
      if (t < D.mark) {
        drawTubes(anim.tubes, ease.inOut(t / D.mark));
        return;
      }
      drawTubes(anim.tubes, 1);
      if (t < D.mark + D.hold) return;
      if (!anim.swapped) {
        anim.swapped = true;
        step = anim.k;
        body.geometry = geos[step];
        edges.geometry = edgeGeos[step];
        chip = chipMesh(step);
        if (chip) pivot.add(chip);
        markerTarget.set(...T(inst.states[step].opt.x));
        ghost.material.opacity = 0.2;
        emit();
      }
      const u = clamp01((t - D.mark - D.hold) / D.slice);
      if (chip) {
        const e = ease.out(u);
        chip.position.copy(chip.userData.dir).multiplyScalar(0.55 * e);
        chip.position.y -= 0.9 * u * u;
        chip.setRotationFromAxisAngle(chip.userData.axis, 0.3 * e);
        chip.material.opacity = 1 - clamp01((u - 0.4) / 0.45);
      }
      tubeMat.opacity = 1 - clamp01((t - D.mark - D.hold - 150) / D.fade);
      if (u >= 1 && t > D.mark + D.hold + D.fade + 150) {
        tubeMat.opacity = 1;
        const k = anim.k;
        clearAnim();
        step = k;
        if (step === inst.states.length - 1) setHullDots(1);
        lastAdvance = now;
      }
    }

    function info() {
      const st = inst.states[step];
      const total = inst.states.length - 1;
      const z = st.opt.z;
      const gap = Math.max(0, (z - inst.zIP) / Math.abs(inst.zIP));
      const phase = step === 0 ? 'Relaxation' : step < inst.solvedAt ? 'Cutting' : step === inst.solvedAt ? 'Solved' : step === total ? 'Integer hull' : 'Finishing the hull';
      return { step, total, solvedAt: inst.solvedAt, z, zIP: inst.zIP, gap, phase, x: st.opt.x, integral: IH.integral(st.opt.x), xIP: inst.xIP, animating: !!anim };
    }

    // interaction: drag to turn, click to cut
    let rotY = 0.6, rotX = 0.18, velY = 0, dragging = false, downAt = null, moved = 0, lastX = 0, lastY = 0;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; downAt = performance.now(); lastX = e.clientX; lastY = e.clientY;
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      rotY += dx * 0.008; velY = dx * 0.008;
      rotX = Math.max(-0.7, Math.min(0.9, rotX + dy * 0.006));
    });
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (moved < 6 && performance.now() - downAt < 400) {
        if (next()) { playing = false; listeners.forEach((f) => f(Object.assign(info(), { paused: true }))); }
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    // label projection + occlusion
    const ray = new THREE.Raycaster();
    const tmp = new THREE.Vector3();
    let labelEl = opts.label || null;
    let visible = true, running = true, raf = 0, prev = performance.now(), w = 1, h = 1;

    function resize() {
      const r = host.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the stone a comfortable size on tall or narrow screens
      const a = w / h;
      camera.fov = Math.max(24, (2 * Math.atan(0.2 / a) * 180) / Math.PI);
      camera.position.set(0, 0.7, 9.4);
      camera.lookAt(0, a < 0.9 ? -0.95 : 0.05, 0);
      camera.updateProjectionMatrix();
      fadeUniforms.uNear.value = 8.7;
      fadeUniforms.uFar.value = 9.7;
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible || !running) { prev = now; return; }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!dragging) {
        velY *= 0.92;
        rotY += velY + (reduce ? 0 : dt * 0.1);
      }
      pivot.rotation.set(rotX, rotY, 0);
      marker.position.lerp(markerTarget, reduce ? 1 : 1 - Math.pow(0.001, dt));
      tickAnim(now);
      if (playing && !anim && inst && step < inst.states.length - 1) {
        const wait = step === 0 ? 1200 : step === inst.solvedAt ? 1600 : 500;
        if (now - lastAdvance > wait) next();
      }
      renderer.render(scene, camera);
      if (labelEl) {
        marker.getWorldPosition(tmp);
        const dist = camera.position.distanceTo(tmp);
        ray.set(camera.position, tmp.clone().sub(camera.position).normalize());
        const hit = ray.intersectObject(body, false)[0];
        const hidden = hit && hit.distance < dist - 0.05;
        const p = tmp.clone().project(camera);
        const x = (p.x * 0.5 + 0.5) * w, y = (-p.y * 0.5 + 0.5) * h;
        const lw = labelEl.offsetWidth || 0;
        const flip = x + 10 + lw > w - 12;
        labelEl.classList.toggle('flip', flip);
        labelEl.style.transform = `translate(${(flip ? x - 10 - lw : x + 10).toFixed(1)}px, ${(y - 8).toFixed(1)}px)`;
        labelEl.style.opacity = hidden ? '0.25' : '1';
        marker.material.opacity = 1;
      }
    }
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.01 });
    io.observe(host);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; });

    let presetIndex = opts.preset || 0;
    load(presetIndex);
    lastAdvance = performance.now();

    return {
      on: (f) => { listeners.push(f); f(info()); },
      info,
      next,
      setStep: (k) => { playing = false; setStep(k); },
      play: () => {
        if (inst && step >= inst.states.length - 1) setStep(0);
        playing = true; lastAdvance = performance.now() - 2000; emit();
      },
      pause: () => { playing = false; emit(); },
      isPlaying: () => playing,
      newBlock: () => { presetIndex++; load(presetIndex); playing = !reduce; lastAdvance = performance.now(); emit(); },
      setRunning: (r) => { running = r; },
      resize,
      snapshot: () => renderer.domElement.toDataURL('image/jpeg', 0.86),
      setView: (y, x) => { rotY = y; rotX = x; },
    };
  }

  return { create, PRESETS };
})();
