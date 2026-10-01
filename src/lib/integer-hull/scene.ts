/*
  Integer Hull: the WebGL room (brief section 8.4), ported from the
  prototype's `HullScene` (three r128) to current three. Imperative on
  purpose: React owns the wall label and controls, this owns the canvas.

  Differences from the prototype, all deliberate:
  - Current three lights physically: every intensity is the prototype's
    times pi, and hex colours that set the light balance are read as linear
    (as r128 did) so the stone matches the prototype by eye.
  - The sanguine accents (optimum, cut tubes, vertex dots) are drawn in the
    exact --chalk-night token and skip tone mapping, so they match the HTML
    label beside them. r128 washed them out to peach.
  - destroy() releases the GPU context; rendering stops when nothing moves
    (reduced motion) or nobody can see it.
*/

import {
  ACESFilmicToneMapping,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Raycaster,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  add,
  centroid,
  dot,
  faces,
  len,
  mul,
  sub,
  vertices,
  type Face,
  type HullInstance,
  type Plane,
  type Vec3,
} from "./geometry";
import { labelSide, type Side } from "./label";
import { MARBLE, NOISE } from "./marble.glsl";

export type SceneStatus = { step: number; playing: boolean; animating: boolean };

export type SceneOptions = {
  reducedMotion: boolean;
  /* the HTML label that follows the LP optimum */
  label?: HTMLElement | null;
  /* the wall label, which the optimum label keeps clear of */
  avoid?: HTMLElement | null;
  onChange?: (status: SceneStatus) => void;
  /* the first frame is on screen, so a still underneath can go */
  onFirstFrame?: () => void;
  /* a lost context (iOS drops it in the background) is temporary: three restores it */
  onContextLost?: () => void;
  onContextRestored?: () => void;
};

export type HullScene = {
  load(inst: HullInstance): void;
  /* the next cut, animated unless reduced motion; false at the end */
  next(): boolean;
  /* jump to a step (the timeline); pauses autoplay */
  setStep(k: number): void;
  play(): void;
  pause(): void;
  /* keyboard turning: radians around the vertical axis, then tilt */
  turn(yaw: number, tilt: number): void;
  status(): SceneStatus;
  destroy(): void;
};

/* Cut animation in ms: mark the section, hold, slice the chip off, fade the marks. */
const D = { mark: 700, hold: 220, slice: 1300, fade: 450 };
/* Autoplay pauses in ms: before the first cut, after the solve, between the rest. */
const WAIT = { start: 1200, solved: 1600, step: 500 };

const ease = {
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t: number) => 1 - Math.pow(1 - t, 3),
};
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/* r128 used hex colours as linear values. Reproducing that keeps the light balance. */
const legacy = (hex: number) =>
  new Color().setRGB(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, LinearSRGBColorSpace);

function cssColor(name: string, fallback: string): Color {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(v || fallback);
}

/* Inject the marble into a standard material: object-space position in, colour out. */
function marbleMaterial(transparent: boolean): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0, transparent });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vObj;\n${NOISE}\n${MARBLE}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= marble(vObj);");
  };
  /* the marble chunk is identical for every instance; three still keys opaque and
     transparent apart, so the body and the chip get one program each */
  m.customProgramCacheKey = () => "integer-hull-marble";
  return m;
}

type Seg = { m: Mesh; a: Vector3; b: Vector3; len: number; start: number; total: number };
type Anim = { k: number; t0: number; swapped: boolean; tubes: Seg[] };

/* null when WebGL is unavailable or setup fails; the room then shows its still */
export function createHullScene(host: HTMLElement, opts: SceneOptions): HullScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  try {
    return build(renderer, host, opts);
  } catch (err) {
    console.error("Integer Hull: scene setup failed", err);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    return null;
  }
}

function build(renderer: WebGLRenderer, host: HTMLElement, opts: SceneOptions): HullScene {
  const reduce = opts.reducedMotion;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.97;
  renderer.setClearColor(0x000000, 0);
  const el = renderer.domElement;
  host.appendChild(el);

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0.7, 9.4);
  camera.lookAt(0, 0.05, 0);
  const PI = Math.PI;
  scene.add(new HemisphereLight(legacy(0xdde5ee), legacy(0x15171a), 0.42 * PI));
  const key = new DirectionalLight(legacy(0xfff2e4), 1.32 * PI);
  key.position.set(-3.4, 4.8, 4.4);
  scene.add(key);
  const rim = new DirectionalLight(legacy(0xbdd0e6), 1.25 * PI);
  rim.position.set(4.6, 1.4, -5.2);
  scene.add(rim);
  const fill = new DirectionalLight(legacy(0xffffff), 0.22 * PI);
  fill.position.set(2.6, -3, 4.2);
  scene.add(fill);

  const chalk = cssColor("--chalk-night", "#d46e54");
  const stoneLegacy = legacy(0xe8e6e1);

  const pivot = new Group();
  scene.add(pivot);
  const bodyMat = marbleMaterial(false);
  const body = new Mesh(new BufferGeometry(), bodyMat);
  pivot.add(body);

  /* round point sprite for the lattice */
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const sctx = sprite.getContext("2d")!;
  sctx.fillStyle = "#fff";
  sctx.beginPath();
  sctx.arc(16, 16, 13, 0, Math.PI * 2);
  sctx.fill();
  const dotTex = new CanvasTexture(sprite);

  const edgeMat = new LineBasicMaterial({ color: legacy(0x23262a), transparent: true, opacity: 0.18 });
  const edges = new LineSegments(new BufferGeometry(), edgeMat);
  edges.scale.setScalar(1.0015);
  pivot.add(edges);

  /* lattice points in front of the stone fade out, so no specks sit on the marble */
  const fadeUniforms = { uNear: { value: 8.7 }, uFar: { value: 9.7 } };
  const latticeMat = new PointsMaterial({
    size: 0.036,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    alphaTest: 0.4,
    sizeAttenuation: true,
    depthWrite: false,
  });
  latticeMat.onBeforeCompile = (sh) => {
    sh.uniforms.uNear = fadeUniforms.uNear;
    sh.uniforms.uFar = fadeUniforms.uFar;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uNear; uniform float uFar; varying float vFade;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvFade = smoothstep(uNear, uFar, -mvPosition.z);");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vFade;")
      .replace(
        "#include <premultiplied_alpha_fragment>",
        "gl_FragColor.a *= vFade;\n#include <premultiplied_alpha_fragment>",
      );
  };
  const ghostMat = new LineDashedMaterial({
    color: stoneLegacy,
    dashSize: 0.05,
    gapSize: 0.045,
    transparent: true,
    opacity: 0,
  });
  const dotGeo = new SphereGeometry(0.024, 12, 8);
  const dotMat = new MeshBasicMaterial({ color: chalk, transparent: true, opacity: 0, toneMapped: false });

  const marker = new Mesh(
    new SphereGeometry(0.045, 20, 14),
    new MeshBasicMaterial({ color: chalk, toneMapped: false }),
  );
  pivot.add(marker);
  const markerTarget = new Vector3();

  const cutGroup = new Group();
  pivot.add(cutGroup);
  const tubeGeo = new CylinderGeometry(0.011, 0.011, 1, 6, 1, true);
  const tubeMat = new MeshBasicMaterial({ color: chalk, transparent: true, toneMapped: false });
  /* one material for every chip: disposing a per-cut material would delete its
     program and recompile it on the next cut, a hitch mid-animation on phones */
  const chipMat = marbleMaterial(true);

  let inst: HullInstance | null = null;
  let T: (p: Vec3) => Vec3 = (p) => p;
  let geos: BufferGeometry[] = [];
  let edgeGeos: BufferGeometry[] = [];
  let latticePts: Points | null = null;
  let ghost: LineSegments | null = null;
  let hullDots: Group | null = null;
  let tubes: Mesh[] = [];
  let chip: Mesh<BufferGeometry, MeshStandardMaterial> | null = null;
  let lost = false;
  let step = 0;
  let anim: Anim | null = null;
  let playing = !reduce;
  let lastAdvance = 0;

  /* render-loop state; declared before anything that can call wake() */
  let raf = 0;
  let prev = 0;
  let visible = true;
  let destroyed = false;
  let drewFirst = false;

  const lastStep = () => (inst ? inst.states.length - 1 : 0);
  const status = (): SceneStatus => ({ step, playing, animating: !!anim });
  const emit = () => opts.onChange?.(status());

  function geometryFrom(F: Face[]): BufferGeometry {
    const pos: number[] = [];
    const nor: number[] = [];
    for (const f of F) {
      const P = f.pts.map(T);
      for (let i = 1; i + 1 < P.length; i++) {
        pos.push(...P[0], ...P[i], ...P[i + 1]);
        nor.push(...f.n, ...f.n, ...f.n);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
    g.computeBoundingSphere();
    return g;
  }

  function unload() {
    clearAnim();
    geos.forEach((g) => g.dispose());
    edgeGeos.forEach((g) => g.dispose());
    geos = [];
    edgeGeos = [];
    if (latticePts) {
      pivot.remove(latticePts);
      latticePts.geometry.dispose();
      latticePts = null;
    }
    if (ghost) {
      pivot.remove(ghost);
      ghost.geometry.dispose();
      ghost = null;
    }
    if (hullDots) {
      pivot.remove(hullDots);
      hullDots = null;
    }
  }

  function load(next: HullInstance) {
    unload();
    inst = next;
    const V0 = inst.states[0].V;
    const ctr = centroid(V0);
    let r = 0;
    for (const v of V0) r = Math.max(r, len(sub(v, ctr)));
    const sc = 1.32 / r;
    T = (p) => [(p[0] - ctr[0]) * sc, (p[1] - ctr[1]) * sc, (p[2] - ctr[2]) * sc];
    geos = inst.states.map((st) => geometryFrom(st.F));
    edgeGeos = geos.map((g) => new EdgesGeometry(g, 1));

    const lp: number[] = [];
    const lc: number[] = [];
    for (let x = -1; x <= 6; x++)
      for (let y = -1; y <= 6; y++)
        for (let z = -1; z <= 6; z++) {
          const q = T([x, y, z]);
          const dist = Math.hypot(q[0], q[1], q[2]);
          if (dist > 2.55) continue;
          lp.push(...q);
          const k = 0.75 * Math.pow(1 - dist / 2.6, 0.9) + 0.05;
          lc.push(0.62 * k, 0.65 * k, 0.69 * k);
        }
    const lg = new BufferGeometry();
    lg.setAttribute("position", new Float32BufferAttribute(lp, 3));
    lg.setAttribute("color", new Float32BufferAttribute(lc, 3));
    latticePts = new Points(lg, latticeMat);
    pivot.add(latticePts);

    ghost = new LineSegments(new EdgesGeometry(geos[0], 1), ghostMat);
    ghost.scale.setScalar(1.002);
    ghost.computeLineDistances();
    pivot.add(ghost);

    hullDots = new Group();
    for (const v of inst.states[lastStep()].V) {
      const m = new Mesh(dotGeo, dotMat);
      m.position.set(...T(v));
      hullDots.add(m);
    }
    pivot.add(hullDots);

    setStep(reduce ? lastStep() : 0);
    playing = !reduce;
    lastAdvance = performance.now();
    emit();
    wake();
  }

  function clearAnim() {
    anim = null;
    tubes.forEach((t) => cutGroup.remove(t));
    tubes = [];
    tubeMat.opacity = 1;
    if (chip) {
      pivot.remove(chip);
      chip.geometry.dispose();
      chip = null;
    }
  }

  /* The new face on the cut plane: the section polygon the tubes trace. */
  function sectionPolygon(k: number): Vec3[] | null {
    const st = inst!.states[k];
    const cut = st.cut!;
    const nl = len(cut.n);
    const nu = mul(cut.n, 1 / nl);
    const f = st.F.find((f) => dot(f.n, nu) > 1 - 1e-6 && Math.abs(f.d - cut.d / nl) < 1e-6);
    return f ? f.pts : null;
  }

  function buildTubes(k: number): Seg[] {
    const pts = sectionPolygon(k);
    if (!pts) return [];
    /* pushed out 0.6% from the old centroid so the tubes sit on the surface */
    const g = centroid(inst!.states[k - 1].V);
    const P = pts.map((p) => T(add(p, mul(sub(p, g), 0.006))));
    const segs: Seg[] = [];
    let total = 0;
    for (let i = 0; i < P.length; i++) {
      const a = new Vector3(...P[i]);
      const b = new Vector3(...P[(i + 1) % P.length]);
      const l = a.distanceTo(b);
      const m = new Mesh(tubeGeo, tubeMat);
      m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
      segs.push({ m, a, b, len: l, start: total, total: 0 });
      total += l;
      cutGroup.add(m);
    }
    segs.forEach((s) => (s.total = total));
    return segs;
  }

  function drawTubes(segs: Seg[], p: number) {
    for (const s of segs) {
      const frac = clamp01((p * s.total - s.start) / s.len);
      s.m.visible = frac > 0.001;
      const end = s.a.clone().lerp(s.b, frac);
      s.m.position.copy(s.a.clone().add(end).multiplyScalar(0.5));
      s.m.scale.set(1, Math.max(1e-4, s.len * frac), 1);
    }
  }

  /* What the cut removes: the previous block intersected with the opposite half-space. */
  function chipMesh(k: number) {
    const prev = inst!.states[k - 1];
    const cut = inst!.states[k].cut!;
    const opposite: Plane = { n: [-cut.n[0], -cut.n[1], -cut.n[2]], d: -cut.d };
    const H = prev.H.concat([opposite]);
    const V = vertices(H);
    if (V.length < 4) return null;
    chipMat.opacity = 1;
    const m = new Mesh(geometryFrom(faces(H, V)), chipMat);
    const nl = len(cut.n);
    const dir = new Vector3(cut.n[0] / nl, cut.n[1] / nl, cut.n[2] / nl);
    const axis = new Vector3().crossVectors(dir, new Vector3(0, 1, 0)).normalize();
    if (!isFinite(axis.x) || axis.lengthSq() < 0.01) axis.set(1, 0, 0);
    m.userData = { dir, axis };
    return m;
  }

  function setHullDots(o: number) {
    dotMat.opacity = o;
  }

  function setStep(k: number) {
    if (!inst) return;
    clearAnim();
    step = Math.max(0, Math.min(lastStep(), k));
    body.geometry = geos[step];
    edges.geometry = edgeGeos[step];
    markerTarget.set(...T(inst.states[step].opt.x));
    marker.position.copy(markerTarget);
    ghostMat.opacity = step > 0 ? 0.2 : 0;
    setHullDots(step === lastStep() ? 1 : 0);
    emit();
    wake();
  }

  function next(): boolean {
    if (!inst) return false;
    if (anim) setStep(anim.k);
    if (step >= lastStep()) return false;
    const k = step + 1;
    if (reduce) {
      setStep(k);
      /* pace Play under reduced motion: one step per wait, not one per frame */
      lastAdvance = performance.now();
      return true;
    }
    anim = { k, t0: performance.now(), swapped: false, tubes: buildTubes(k) };
    tubes = anim.tubes.map((s) => s.m);
    emit();
    wake();
    return true;
  }

  function tickAnim(now: number) {
    if (!anim || !inst) return;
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
      ghostMat.opacity = 0.2;
      emit();
    }
    const u = clamp01((t - D.mark - D.hold) / D.slice);
    if (chip) {
      const e = ease.out(u);
      const { dir, axis } = chip.userData as { dir: Vector3; axis: Vector3 };
      chip.position.copy(dir).multiplyScalar(0.55 * e);
      chip.position.y -= 0.9 * u * u;
      chip.setRotationFromAxisAngle(axis, 0.3 * e);
      chip.material.opacity = 1 - clamp01((u - 0.4) / 0.45);
    }
    tubeMat.opacity = 1 - clamp01((t - D.mark - D.hold - 150) / D.fade);
    if (u >= 1 && t > D.mark + D.hold + D.fade + 150) {
      clearAnim();
      if (step === lastStep()) setHullDots(1);
      lastAdvance = now;
      emit();
    }
  }

  /* drag to turn, click to cut */
  let rotY = 0.6;
  let rotX = 0.18;
  let velY = 0;
  let dragging = false;
  let downAt = 0;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  /* one pointer at a time: a second finger or a right-click neither turns nor cuts */
  let activeId: number | null = null;
  const onDown = (e: PointerEvent) => {
    if (activeId !== null || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    activeId = e.pointerId;
    dragging = true;
    moved = 0;
    downAt = performance.now();
    lastX = e.clientX;
    lastY = e.clientY;
    el.setPointerCapture?.(e.pointerId);
    wake();
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== activeId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.008;
    velY = dx * 0.008;
    rotX = Math.max(-0.7, Math.min(0.9, rotX + dy * 0.006));
    wake();
  };
  const release = (e: PointerEvent, cut: boolean) => {
    if (!dragging || e.pointerId !== activeId) return;
    dragging = false;
    activeId = null;
    if (cut && moved < 6 && performance.now() - downAt < 400 && next()) {
      playing = false;
      emit();
    }
    wake();
  };
  const onUp = (e: PointerEvent) => release(e, true);
  /* a cancelled touch (the page took the gesture) never cuts */
  const onCancel = (e: PointerEvent) => release(e, false);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onCancel);
  /* three calls preventDefault on loss, so the browser restores the context and
     three re-uploads everything; until then nothing renders */
  const onLost = () => {
    lost = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    opts.onContextLost?.();
  };
  const onRestored = () => {
    lost = false;
    wake();
    opts.onContextRestored?.();
  };
  el.addEventListener("webglcontextlost", onLost);
  el.addEventListener("webglcontextrestored", onRestored);

  /* the label follows the optimum, points away from the stone, dims behind it */
  const labelEl = opts.label ?? null;
  const avoidEl = opts.avoid ?? null;
  const ray = new Raycaster();
  const tmp = new Vector3();
  const toMarker = new Vector3();
  const centre = new Vector3();
  let side: Side = "right";
  let w = 1;
  let h = 1;

  function resize() {
    const r = host.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const a = w / h;
    camera.aspect = a;
    /* keep the stone a comfortable size on tall or narrow screens */
    camera.fov = Math.max(24, (2 * Math.atan(0.2 / a) * 180) / Math.PI);
    camera.position.set(0, 0.7, 9.4);
    /* on phones the stone sits above the wall label */
    camera.lookAt(0, a < 0.9 ? -0.95 : 0.05, 0);
    camera.updateProjectionMatrix();
    /* setSize clears the canvas: draw now, or a still scene flashes blank */
    if (inst && !lost && drewFirst) {
      renderer.render(scene, camera);
      placeLabel();
    }
    wake();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  /* moving the window to another display changes the pixel ratio without a resize */
  let dprQuery: MediaQueryList | null = null;
  const onDpr = () => {
    resize();
    watchDpr();
  };
  function watchDpr() {
    dprQuery?.removeEventListener("change", onDpr);
    dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    dprQuery.addEventListener("change", onDpr);
  }
  watchDpr();
  resize();

  function placeLabel() {
    if (!labelEl || !labelEl.offsetParent) return;
    marker.getWorldPosition(tmp);
    const dist = camera.position.distanceTo(tmp);
    ray.set(camera.position, toMarker.copy(tmp).sub(camera.position).normalize());
    const hit = ray.intersectObject(body, false)[0];
    const hidden = !!hit && hit.distance < dist - 0.05;
    const p = tmp.project(camera);
    const x = (p.x * 0.5 + 0.5) * w;
    const y = (-p.y * 0.5 + 0.5) * h;
    const cx = (centre.set(0, 0, 0).project(camera).x * 0.5 + 0.5) * w;
    const lw = labelEl.offsetWidth || 0;
    const lh = labelEl.offsetHeight || 0;
    const a = avoidEl?.getBoundingClientRect();
    side = labelSide({ x, y, lw, lh, w, cx, prev: side, avoid: a ?? null });
    const flip = side === "left";
    labelEl.toggleAttribute("data-flip", flip);
    labelEl.style.transform = `translate(${(flip ? x - 10 - lw : x + 10).toFixed(1)}px, ${(y - 8).toFixed(1)}px)`;
    labelEl.style.opacity = hidden ? "0.25" : "1";
  }

  /* Render loop: runs while something moves and someone can see it. */
  const moving = () =>
    !reduce ||
    dragging ||
    Math.abs(velY) > 1e-5 ||
    !!anim ||
    (playing && step < lastStep());

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (!dragging) {
      velY *= 0.92;
      if (Math.abs(velY) <= 1e-5) velY = 0;
      rotY += velY + (reduce ? 0 : dt * 0.1);
    }
    pivot.rotation.set(rotX, rotY, 0);
    marker.position.lerp(markerTarget, reduce ? 1 : 1 - Math.pow(0.001, dt));
    tickAnim(now);
    if (inst && playing && !anim && step < lastStep()) {
      const wait = step === 0 ? WAIT.start : step === inst.solvedAt ? WAIT.solved : WAIT.step;
      if (now - lastAdvance > wait) next();
    }
    renderer.render(scene, camera);
    placeLabel();
    if (!drewFirst) {
      drewFirst = true;
      opts.onFirstFrame?.();
    }
    if (moving()) schedule();
  }

  function schedule() {
    if (!raf && visible && !lost && !document.hidden && !destroyed) raf = requestAnimationFrame(frame);
  }

  /* resume after a pause without a jump in the turntable */
  function wake() {
    if (raf) return;
    prev = performance.now();
    schedule();
  }

  const io = new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting;
      if (visible) wake();
    },
    { threshold: 0.01 },
  );
  io.observe(host);
  const onVisibility = () => {
    if (!document.hidden) wake();
  };
  document.addEventListener("visibilitychange", onVisibility);

  /* compile every program now (the chip's included), not mid-way through the first cut */
  const warm = new Mesh(new BufferGeometry(), chipMat);
  pivot.add(warm);
  renderer.compile(scene, camera);
  pivot.remove(warm);
  warm.geometry.dispose();

  return {
    load,
    next() {
      const moved = next();
      if (moved) {
        playing = false;
        emit();
      }
      return moved;
    },
    setStep(k) {
      playing = false;
      setStep(k);
    },
    play() {
      if (inst && step >= lastStep()) setStep(0);
      playing = true;
      lastAdvance = performance.now() - 2000;
      emit();
      wake();
    },
    pause() {
      playing = false;
      emit();
    },
    turn(yaw, tilt) {
      rotY += yaw;
      rotX = Math.max(-0.7, Math.min(0.9, rotX + tilt));
      wake();
    },
    status,
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("webglcontextlost", onLost);
      el.removeEventListener("webglcontextrestored", onRestored);
      dprQuery?.removeEventListener("change", onDpr);
      unload();
      body.geometry.dispose();
      edges.geometry.dispose();
      marker.geometry.dispose();
      (marker.material as MeshBasicMaterial).dispose();
      for (const d of [bodyMat, chipMat, edgeMat, latticeMat, ghostMat, dotMat, tubeMat, dotGeo, tubeGeo, dotTex]) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    },
  };
}
