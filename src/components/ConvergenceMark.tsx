"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

/*
  The signature element: three fields (optimization and data,
  quantitative finance, design and visual art) drawing inward to a
  single convergence node. Animates once on mount; renders the final
  static state under prefers-reduced-motion.

  interactive: on fine-pointer devices the center node and spokes
  lean a few pixels toward the cursor on a spring and snap back on
  leave. No idle cost: springs sleep at rest.

  variant "diverge" (the 404 state): the spokes reach toward the
  center but miss it, and no convergence node forms.
*/

type ConvergenceMarkProps = {
  size?: number;
  className?: string;
  animate?: boolean;
  interactive?: boolean;
  variant?: "converge" | "diverge";
  title?: string;
};

const V = {
  opt: { x: 100, y: 20 }, // top: optimization and data
  fin: { x: 24, y: 172 }, // bottom-left: quantitative finance
  art: { x: 176, y: 172 }, // bottom-right: design and visual art
};
const CENTER = { x: 100, y: 121 }; // centroid, the convergence

/* Where each spoke ends up when it misses (404 state) */
const MISS = [
  { x: 88, y: 102 },
  { x: 118, y: 132 },
  { x: 84, y: 138 },
];

const SPOKES = [
  { from: V.opt, color: "var(--color-field-opt)", delay: 0.1 },
  { from: V.fin, color: "var(--color-field-fin)", delay: 0.25 },
  { from: V.art, color: "var(--color-field-art)", delay: 0.4 },
];

const SPRING = { stiffness: 130, damping: 15, mass: 0.4 };

export function ConvergenceMark({
  size = 220,
  className,
  animate = true,
  interactive = false,
  variant = "converge",
  title = "Optimization, quantitative finance, and design converging",
}: ConvergenceMarkProps) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [finePointer, setFinePointer] = useState(false);
  const on = animate && !reduce;
  const diverge = variant === "diverge";

  useEffect(() => {
    if (!interactive) return;
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
  }, [interactive]);

  const hot = interactive && finePointer && !reduce && !diverge;

  /* Cursor lean, in viewBox units. Springs rest at zero. */
  const ox = useSpring(0, SPRING);
  const oy = useSpring(0, SPRING);
  const cx = useTransform(ox, (v) => CENTER.x + v);
  const cy = useTransform(oy, (v) => CENTER.y + v);

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!hot || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 200;
    const py = ((e.clientY - rect.top) / rect.height) * 200;
    const clamp = (v: number) => Math.max(-9, Math.min(9, v));
    ox.set(clamp((px - CENTER.x) * 0.16));
    oy.set(clamp((py - CENTER.y) * 0.16));
  };

  const handleLeave = () => {
    ox.set(0);
    oy.set(0);
  };

  const line = (delay: number) =>
    on
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: {
            duration: 1.1,
            delay,
            ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
          },
        }
      : { initial: false as const, animate: { pathLength: 1, opacity: 1 } };

  const node = (delay: number) =>
    on
      ? {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { duration: 0.5, delay: delay + 0.7 },
        }
      : { initial: false as const, animate: { scale: 1, opacity: 1 } };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      onPointerMove={hot ? handleMove : undefined}
      onPointerLeave={hot ? handleLeave : undefined}
    >
      {/* Faint outer triangle */}
      <path
        d={`M${V.opt.x} ${V.opt.y} L${V.art.x} ${V.art.y} L${V.fin.x} ${V.fin.y} Z`}
        fill="none"
        stroke="var(--color-line)"
        strokeWidth={1}
        strokeLinejoin="round"
      />

      {/* Spokes: into the center, or past it on the 404 */}
      {SPOKES.map((s, i) => (
        <motion.line
          key={i}
          x1={s.from.x}
          y1={s.from.y}
          x2={diverge ? MISS[i].x : cx}
          y2={diverge ? MISS[i].y : cy}
          stroke={s.color}
          strokeWidth={1.6}
          strokeLinecap="round"
          {...line(s.delay)}
        />
      ))}

      {/* Vertex nodes */}
      {SPOKES.map((s, i) => (
        <motion.circle
          key={`v${i}`}
          cx={s.from.x}
          cy={s.from.y}
          r={4.5}
          fill={s.color}
          style={{ transformOrigin: `${s.from.x}px ${s.from.y}px` }}
          {...node(s.delay)}
        />
      ))}

      {diverge ? (
        /* The convergence that never happens */
        <motion.circle
          cx={CENTER.x}
          cy={CENTER.y}
          r={6.5}
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth={1}
          strokeDasharray="2 3"
          style={{ transformOrigin: `${CENTER.x}px ${CENTER.y}px` }}
          {...node(0.55)}
        />
      ) : (
        <>
          {/* Breathing halo around the convergence node */}
          {on ? (
            <motion.circle
              cx={cx}
              cy={cy}
              r={10}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth={1}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0, 0.45, 0], scale: [0.7, 1.5, 0.7] }}
              transition={{
                duration: 4.5,
                delay: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ transformOrigin: `${CENTER.x}px ${CENTER.y}px` }}
            />
          ) : null}

          {/* Convergence node */}
          <motion.circle
            cx={cx}
            cy={cy}
            r={5.5}
            fill="var(--color-bone)"
            style={{ transformOrigin: `${CENTER.x}px ${CENTER.y}px` }}
            {...node(0.55)}
          />
        </>
      )}
    </svg>
  );
}
