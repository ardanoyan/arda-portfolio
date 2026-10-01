"use client";

/*
  The Integer Hull room (brief section 8). React owns the words and the
  controls; lib/integer-hull/scene.ts owns the canvas. three.js is loaded
  with a dynamic import after mount, so it never reaches the wall's bundle
  and the label, readout and steps are in the server HTML.
*/

import { useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { presetInstance } from "@/lib/integer-hull/presets";
import { formatBound, formatGap, formatPoint, stepInfo } from "@/lib/integer-hull/readout";
import type { HullScene, SceneStatus } from "@/lib/integer-hull/scene";
import { pieces } from "@/content/site";
import { HULL_STILL_SIZES, hullStill } from "./hullStill";
import styles from "./IntegerHullRoom.module.css";

/* loading: the still shows while three loads. live: the canvas has drawn.
   lost: the GPU context dropped (iOS in the background); the still covers until
   it is restored. nogl: no WebGL at all, so the still stays with a note. */
type Mode = "loading" | "live" | "lost" | "nogl";

/* keyboard turning on the stage, in radians per key press */
const TURN = { yaw: 0.15, tilt: 0.08 };

/* Resolves once no view transition is animating, so the plate's morph lands on
   the still before the live canvas fades in over it. */
function afterViewTransitions(): Promise<void> {
  const running = document.getAnimations().filter((a) => {
    const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement;
    return !!pseudo && pseudo.startsWith("::view-transition");
  });
  return Promise.all(running.map((a) => a.finished.catch(() => undefined))).then(() => undefined);
}

const STAGE_LABEL =
  "A white marble polytope that is cut, plane by plane, until it becomes the integer hull: every corner lands on a lattice point.";

export function IntegerHullRoom() {
  const router = useRouter();
  const [preset, setPreset] = useState(0);
  const inst = useMemo(() => presetInstance(preset), [preset]);
  const [status, setStatus] = useState<SceneStatus>({ step: 0, playing: false, animating: false });
  const [mode, setMode] = useState<Mode>("loading");

  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const wallLabelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HullScene | null>(null);
  const instRef = useRef(inst);

  useEffect(() => {
    instRef.current = inst;
    sceneRef.current?.load(inst);
  }, [inst]);

  useEffect(() => {
    let cancelled = false;
    let scene: HullScene | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/lib/integer-hull/scene")
      .then(({ createHullScene }) => {
        if (cancelled || !hostRef.current) return;
        scene = createHullScene(hostRef.current, {
          reducedMotion,
          label: labelRef.current,
          avoid: wallLabelRef.current,
          onChange: setStatus,
          onFirstFrame: () =>
            afterViewTransitions().then(() => {
              if (!cancelled) setMode((m) => (m === "loading" ? "live" : m));
            }),
          onContextLost: () => setMode((m) => (m === "nogl" ? m : "lost")),
          onContextRestored: () => setMode((m) => (m === "lost" ? "live" : m)),
        });
        if (!scene) {
          setMode("nogl");
          return;
        }
        sceneRef.current = scene;
        scene.load(instRef.current);
      })
      .catch(() => {
        if (!cancelled) setMode("nogl");
      });
    return () => {
      cancelled = true;
      scene?.destroy();
      sceneRef.current = null;
    };
  }, []);

  /* Escape returns to the wall (brief 8.5) */
  useEffect(() => {
    router.prefetch("/");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/#pieces");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const last = inst.states.length - 1;
  /* without WebGL the still shows the finished hull, so the words do too */
  const info = stepInfo(inst, mode === "nogl" ? last : status.step);
  const pct = (info.step / info.total) * 100;
  const playLabel =
    status.playing && info.step < info.total ? "Pause" : info.step >= info.total ? "Replay" : "Play";

  /* the stage is focusable: arrows turn the stone, Enter or Space makes the next cut */
  const onStageKey = (e: React.KeyboardEvent) => {
    const scene = sceneRef.current;
    if (!scene || mode !== "live") return;
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-TURN.yaw, 0],
      ArrowRight: [TURN.yaw, 0],
      ArrowUp: [0, -TURN.tilt],
      ArrowDown: [0, TURN.tilt],
    };
    if (e.key in turns) {
      e.preventDefault();
      scene.turn(...turns[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      scene.next();
    }
  };

  const togglePlay = () => {
    const scene = sceneRef.current;
    if (!scene) return;
    const s = scene.status();
    if (s.playing && s.step < last) scene.pause();
    else scene.play();
  };

  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div className={styles.room} data-room>
        <div
          className={styles.stage}
          role="img"
          aria-label={STAGE_LABEL}
          aria-describedby={mode === "live" ? "hull-keys" : undefined}
          tabIndex={mode === "live" ? 0 : undefined}
          onKeyDown={onStageKey}
        >
          <ViewTransition name="integer-hull" share="morph" default="none">
            <div className={styles.still} data-gone={mode === "live" ? "" : undefined}>
              <Image src={hullStill} alt="" preload sizes={HULL_STILL_SIZES} />
            </div>
          </ViewTransition>
          <div ref={hostRef} className={styles.host} data-live={mode === "live" ? "" : undefined} />
        </div>
        <p id="hull-keys" className={styles.srOnly}>
          Arrow keys turn the stone. Enter makes the next cut.
        </p>

        <div
          ref={labelRef}
          className={styles.optLabel}
          data-idle={mode === "live" ? undefined : ""}
          aria-hidden="true"
        >
          {info.integral ? (
            <>
              <b>Optimum</b> {formatPoint(info.x)}, integral
            </>
          ) : (
            <>
              <b>LP optimum</b> {formatPoint(info.x)}
            </>
          )}
        </div>

        <div className={styles.top}>
          <Link href="/#pieces" className={styles.back}>
            <span aria-hidden="true">←</span> A. N. Karasoglu <span>Pieces, 1 of 3</span>
          </Link>
          {mode !== "nogl" ? (
            <p className={styles.hint}>Drag to turn the stone. Click it to make the next cut.</p>
          ) : null}
        </div>

        <main id="main" className={styles.bottom}>
          <div ref={wallLabelRef} className={styles.label}>
            <h1>Integer Hull</h1>
            <p className={`${styles.meta} ${styles.mono}`}>{pieces.room.artistLine}</p>
            <p className={styles.desc}>{pieces.room.paragraph}</p>
            {mode === "nogl" ? (
              <p className={`${styles.note} ${styles.mono}`}>
                This piece needs WebGL, which is turned off or unavailable in this browser.
              </p>
            ) : null}
            <p className={`${styles.readout} ${styles.mono}`} aria-live="polite" aria-atomic="true">
              <span className={styles.phase}>{info.phase}</span>
              <span>
                Cut <b>{info.step}</b> of {info.total}
              </span>
              <span>
                LP bound <b>{formatBound(info.z)}</b>
              </span>
              <span>
                Best integer <b>{info.zIP}</b>
              </span>
              <span>
                Gap <b>{formatGap(info.gap)}</b>
              </span>
            </p>
            <details className={`${styles.steps} ${styles.mono}`}>
              <summary>Steps as text</summary>
              {/* focusable, so keyboard users can scroll a long list */}
              <ol start={0} tabIndex={0} aria-label="Steps">
                {inst.states.map((_, k) => {
                  const s = stepInfo(inst, k);
                  return (
                    <li key={k} aria-current={k === info.step ? "step" : undefined}>
                      {k === 0 ? "Relaxation" : `Cut ${k} of ${s.total}, ${s.phase.toLowerCase()}`}. LP bound{" "}
                      {formatBound(s.z)} at {formatPoint(s.x)}
                      {s.integral ? ", integral" : ""}.
                    </li>
                  );
                })}
              </ol>
            </details>
          </div>

          {mode !== "nogl" ? (
            <div className={styles.scrub}>
              <div className={styles.row}>
                <button className={styles.ctrl} type="button" onClick={togglePlay}>
                  {playLabel}
                </button>
                <div className={styles.track}>
                  <div className={styles.rail} />
                  <div className={styles.fill} style={{ width: `${pct}%` }} />
                  {Array.from({ length: info.total }, (_, i) => i + 1).map((k) => (
                    <div
                      key={k}
                      className={styles.tick}
                      data-solve={k === info.solvedAt ? "" : undefined}
                      style={{ left: `${(k / info.total) * 100}%` }}
                    />
                  ))}
                  <input
                    type="range"
                    min={0}
                    max={info.total}
                    step={1}
                    value={info.step}
                    onChange={(e) => sceneRef.current?.setStep(Number(e.target.value))}
                    aria-label="Solver progress, from the relaxation to the integer hull"
                    aria-valuetext={`${info.phase}, cut ${info.step} of ${info.total}`}
                  />
                  <div className={styles.knob} style={{ left: `${pct}%` }} />
                  {/* on the rail, so it sits exactly under the solve tick */}
                  <span
                    className={`${styles.solvedLabel} ${styles.mono}`}
                    aria-hidden="true"
                    style={{ left: `${(info.solvedAt / info.total) * 100}%` }}
                  >
                    Solved
                  </span>
                </div>
                <button className={styles.ctrl} type="button" onClick={() => setPreset((p) => p + 1)}>
                  New block
                </button>
              </div>
              <div className={`${styles.legend} ${styles.mono}`} aria-hidden="true">
                <span>Relaxation</span>
                <span>Integer hull</span>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </ViewTransition>
  );
}
