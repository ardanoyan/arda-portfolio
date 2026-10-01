"use client";

import { useCallback, useEffect, useRef } from "react";

/*
  Shared canvas harness (brief section 9).

  Every 2D canvas on the site is device-pixel-ratio aware, redraws on resize,
  takes its colours from the CSS tokens, pauses when off-screen or when the
  tab is hidden, and renders a single static frame under prefers-reduced-motion.

  A draw function may return false to say it has settled; the loop then stops
  until redraw() wakes it, so a finished piece costs nothing per frame.
*/

export type DrawFn = (
  ctx: CanvasRenderingContext2D,
  size: { w: number; h: number },
  now: number,
) => void | boolean;

export type CanvasOptions = {
  /** Static figures paint once per resize instead of holding a rAF loop. */
  animate?: boolean;
};

/**
  Canvas font string for a type token. next/font self-hosts each family under
  a hashed name, so a literal like "IBM Plex Mono" would silently fall back.
  The resolved CSS variable carries the real family list.
*/
export function canvasFont(
  size: number,
  family: "--mono" | "--math" | "--text" | "--display",
  style = "",
): string {
  return `${style ? style + " " : ""}${size}px ${token(family, "monospace")}`;
}

/** Reads a design token off the document so canvases match the CSS. */
export function token(name: string, fallback = "#000"): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}

/** True when the visitor asked for reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useCanvas(draw: DrawFn, options: CanvasOptions = {}) {
  const animate = options.animate ?? true;
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const wakeRef = useRef<() => void>(() => {});

  /* Keep the latest draw function after each commit, never during render. */
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    let frame = 0;
    let visible = true;
    let alive = true;
    let size = { w: 0, h: 0 };

    const paint = (now: number) => {
      ctx.clearRect(0, 0, size.w, size.h);
      return drawRef.current(ctx, size, now);
    };

    const loop = (now: number) => {
      frame = 0;
      const settled = paint(now) === false;
      if (!settled && visible && !document.hidden)
        frame = requestAnimationFrame(loop);
    };

    const run = () => {
      if (reduce || !animate || frame || !visible || document.hidden) return;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = { w: rect.width, h: rect.height };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(performance.now());
    };

    /* Repaint now, and restart the loop if the piece is animated. */
    wakeRef.current = () => {
      paint(performance.now());
      run();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) run();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : run());
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    run();

    /* Canvas text locks in its font at paint time; repaint once fonts load. */
    document.fonts?.ready.then(() => {
      if (alive) paint(performance.now());
    });

    return () => {
      alive = false;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate]);

  const redraw = useCallback(() => wakeRef.current(), []);
  return { ref, redraw };
}
