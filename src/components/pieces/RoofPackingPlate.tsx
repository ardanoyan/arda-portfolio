"use client";

import { useRef, useState } from "react";
import { canvasFont, prefersReducedMotion, token, useCanvas } from "@/lib/canvas";
import {
  MOD,
  SETBACK,
  newClock,
  place,
  search,
  settledReadout,
  sweepReadout,
  tick,
  type Pt,
  type Search,
  type SweepClock,
} from "@/lib/pieces/roof";
import styles from "./Plate.module.css";

/*
  Roof Packing plate (brief section 9). All 256 offsets are scored up front;
  the sweep on screen is a replay at 7 ms per offset, then it settles on the
  best layout and stops drawing. An illustration of the idea behind PVhane,
  not the production engine.
*/

/* Module fill from the prototype palette; not a wall token. */
const MODULE_FILL = "#1a1f26";

type State = { seed: number; s: Search; clock: SweepClock };

function start(seed: number): State {
  return { seed, s: search(seed), clock: newClock(prefersReducedMotion()) };
}

export function RoofPackingPlate() {
  /*
    useRef(start(3)) would evaluate start(3), a full 256-offset search, on
    every render and discard it. useState's lazy initialiser runs it once.
  */
  const [initial] = useState(() => start(3));
  const st = useRef<State>(initial);
  const readEl = useRef<HTMLSpanElement>(null);

  const { ref, redraw } = useCanvas((ctx, { w, h }, now) => {
    const cur = st.current;
    const { R, trials, best } = cur.s;
    const stone = token("--stone", "#e8e6e1");
    const dust = token("--dust", "#a19f9a");

    const pad = 26;
    const sc = Math.min((w - pad * 2) / R.W, (h - pad * 2 - 34) / R.D);
    const ox0 = (w - R.W * sc) / 2;
    const oy0 = pad + (h - pad * 2 - 34 - R.D * sc) / 2 + R.D * sc;
    const P = (p: Pt): Pt => [ox0 + p[0] * sc, oy0 - p[1] * sc];

    let mods: Pt[] = best.mods;
    let label = settledReadout(best.mods.length);
    const k = tick(cur.clock, now, trials.length);
    if (k >= 0) {
      mods = place(R, trials[k][0], trials[k][1]);
      label = sweepReadout(k, mods.length);
    }
    const done = cur.clock.done;

    const outline = (pts: Pt[]) => {
      ctx.beginPath();
      pts.forEach((p, i) =>
        i === 0 ? ctx.moveTo(...P(p)) : ctx.lineTo(...P(p)),
      );
      ctx.closePath();
    };

    /* roof, then the setback */
    ctx.strokeStyle = stone;
    ctx.lineWidth = 1.2;
    outline(R.poly);
    ctx.stroke();
    ctx.strokeStyle = "rgba(161, 159, 154, 0.6)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    outline(R.inset);
    ctx.stroke();
    ctx.setLineDash([]);

    /* chimney: hatched, then outlined */
    const a = P([R.obs[0], R.obs[3]]);
    const b = P([R.obs[2], R.obs[1]]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.clip();
    ctx.strokeStyle = "rgba(232, 230, 225, 0.5)";
    for (let x = a[0] - 40; x < b[0] + 40; x += 5) {
      ctx.beginPath();
      ctx.moveTo(x, b[1]);
      ctx.lineTo(x + 40, a[1]);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = stone;
    ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);

    /* modules, bottom row first */
    const mw = MOD.w * sc;
    const mh = MOD.h * sc;
    for (const [x, y] of mods) {
      const [px, py] = P([x, y + MOD.h]);
      ctx.fillStyle = MODULE_FILL;
      ctx.fillRect(px, py, mw, mh);
      ctx.strokeStyle = done
        ? "rgba(232, 230, 225, 0.7)"
        : "rgba(232, 230, 225, 0.35)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, mw - 1, mh - 1);
      ctx.strokeStyle = "rgba(232, 230, 225, 0.14)";
      ctx.beginPath();
      ctx.moveTo(px + mw / 2, py + 2);
      ctx.lineTo(px + mw / 2, py + mh - 2);
      for (let k = 1; k <= 3; k++) {
        ctx.moveTo(px + 2, py + (mh * k) / 4);
        ctx.lineTo(px + mw - 2, py + (mh * k) / 4);
      }
      ctx.stroke();
    }

    /* eave caption */
    ctx.fillStyle = dust;
    ctx.font = canvasFont(11, "--mono");
    const e = P([0, 0]);
    ctx.fillText(
      `eave ${R.W.toFixed(1)} m · setback ${SETBACK} m`,
      e[0],
      e[1] + 18,
    );

    if (readEl.current) readEl.current.textContent = label;

    /* settled: stop the loop until "New roof" wakes it */
    return done ? false : undefined;
  });

  const newRoof = () => {
    st.current = start(st.current.seed + 1);
    redraw();
  };

  return (
    <div className={styles.plate}>
      <canvas
        ref={ref}
        className={styles.canvas}
        role="img"
        aria-label="A roof seen from above with a chimney and a dashed setback line. Solar modules are packed inside the setback; the search tries 256 grid offsets and keeps the layout that fits the most modules."
      />
      <div className={styles.bar}>
        <span ref={readEl} className={styles.read}>
          modules
        </span>
        <button type="button" className={styles.btn} onClick={newRoof}>
          New roof
        </button>
      </div>
    </div>
  );
}
