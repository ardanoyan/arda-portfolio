"use client";

import { useRef, useState } from "react";
import { prefersReducedMotion, token, useCanvas } from "@/lib/canvas";
import {
  STILL_TARGET,
  VERTICES,
  driftTarget,
  readout,
  run,
  type Vec,
} from "@/lib/pieces/zigzag";
import styles from "./Plate.module.css";

/*
  Zigzag plate (brief section 9). Frank-Wolfe chases the pointer, or a slow
  Lissajous drift when idle. Draw order follows concept.html.
*/

export function ZigzagPlate() {
  const [away, setAway] = useState(false);
  /* read by the draw loop; written only in the toggle handler */
  const awayRef = useRef(false);

  const target = useRef<Vec | null>(null);
  const inside = useRef(false);
  const t0 = useRef(0);
  const readEl = useRef<HTMLSpanElement>(null);

  const { ref, redraw } = useCanvas((ctx, { w, h }, now) => {
    if (!t0.current) t0.current = now;
    const stone = token("--stone", "#e8e6e1");
    const chalk = token("--chalk-night", "#d46e54");

    const sc = Math.min(w, h) * 0.42;
    const cx = w / 2;
    const cy = h * 0.46;
    const P = (p: Vec): Vec => [cx + p[0] * sc, cy + p[1] * sc];

    let t = target.current;
    if (!inside.current || !t) {
      t = prefersReducedMotion()
        ? STILL_TARGET
        : driftTarget((now - t0.current) / 1000);
    }
    const r = run(t, awayRef.current);
    const tp = P(t);

    /* level sets of the objective, clipped to the polygon */
    ctx.save();
    ctx.beginPath();
    VERTICES.forEach((v, i) =>
      i === 0 ? ctx.moveTo(...P(v)) : ctx.lineTo(...P(v)),
    );
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "rgba(232, 230, 225, 0.08)";
    ctx.lineWidth = 1;
    for (let rad = 14; rad < Math.max(w, h) * 1.5; rad += 16) {
      ctx.beginPath();
      ctx.arc(tp[0], tp[1], rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    /* the polygon and its corners */
    ctx.strokeStyle = stone;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    VERTICES.forEach((v, i) =>
      i === 0 ? ctx.moveTo(...P(v)) : ctx.lineTo(...P(v)),
    );
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = stone;
    for (const v of VERTICES) {
      const [px, py] = P(v);
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }

    /* the last oracle answer */
    const last = r.path[r.path.length - 1];
    ctx.strokeStyle = "rgba(161, 159, 154, 0.45)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(...P(last));
    ctx.lineTo(...P(VERTICES[r.lastV]));
    ctx.stroke();
    ctx.setLineDash([]);

    /* the iterate path */
    ctx.strokeStyle = chalk;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    r.path.forEach((p, i) =>
      i === 0 ? ctx.moveTo(...P(p)) : ctx.lineTo(...P(p)),
    );
    ctx.stroke();
    ctx.fillStyle = stone;
    for (const p of r.path) {
      ctx.beginPath();
      ctx.arc(...P(p), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    /* the target */
    ctx.strokeStyle = chalk;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(tp[0], tp[1], 6, 0, Math.PI * 2);
    ctx.moveTo(tp[0] - 10, tp[1]);
    ctx.lineTo(tp[0] + 10, tp[1]);
    ctx.moveTo(tp[0], tp[1] - 10);
    ctx.lineTo(tp[0], tp[1] + 10);
    ctx.stroke();

    if (readEl.current) readEl.current.textContent = readout(r);
  });

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sc = Math.min(rect.width, rect.height) * 0.42;
    target.current = [
      (e.clientX - rect.left - rect.width / 2) / sc,
      (e.clientY - rect.top - rect.height * 0.46) / sc,
    ];
    inside.current = true;
    if (prefersReducedMotion()) redraw();
  };

  const onLeave = () => {
    inside.current = false;
    t0.current = performance.now();
    if (prefersReducedMotion()) redraw();
  };

  const toggle = () => {
    setAway((a) => !a);
    awayRef.current = !awayRef.current;
    redraw();
  };

  return (
    <div className={styles.plate}>
      <canvas
        ref={ref}
        className={styles.canvas}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        role="img"
        aria-label="Frank-Wolfe on a seven-sided polygon. The red path is the sequence of iterates chasing a target point; move the pointer to set the target. With away steps on, the method drops the wrong corner and walks straight in."
      />
      <div className={styles.bar}>
        <span ref={readEl} className={styles.read}>
          40 steps
        </span>
        <button
          type="button"
          className={styles.btn}
          aria-pressed={away}
          onClick={toggle}
        >
          {away ? "Away steps: on" : "Away steps: off"}
        </button>
      </div>
    </div>
  );
}
