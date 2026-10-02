"use client";

/* A study's generative sketch on its plate (brief 7.3a). Planned cards only,
   and only in the local preview; a done study shows its result figure. The
   sketch arrives as a lazy chunk (sketches/load.ts); its label comes from
   the server so the canvas is described before any code loads. */

import { useEffect, useRef } from "react";
import type { SketchName } from "./sketches";
import { loadSketch } from "./sketches/load";
import { registerPlate } from "./plateLoop";
import styles from "./Studies.module.css";

export function StudyPlate({ sketch, label }: { sketch: SketchName; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    let release: (() => void) | undefined;
    loadSketch[sketch]().then((s) => {
      if (!cancelled && ref.current) release = registerPlate(ref.current, s);
    });
    return () => {
      cancelled = true;
      release?.();
    };
  }, [sketch]);
  return <canvas ref={ref} className={styles.canvas} role="img" aria-label={label} />;
}
