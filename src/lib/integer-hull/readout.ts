/*
  What the room says about a step (brief section 8.2, "Readout per step").
  Pure, so the wall label, the timeline, the "Steps as text" list and the
  server-rendered first frame all read the same numbers.
*/

import { integral, type HullInstance, type Vec3 } from "./geometry";

export type PhaseLabel = "Relaxation" | "Cutting" | "Solved" | "Finishing the hull" | "Integer hull";

export type StepInfo = {
  step: number;
  total: number;
  solvedAt: number;
  phase: PhaseLabel;
  /* LP bound c·x at the current optimum */
  z: number;
  zIP: number;
  /* (z - zIP) / |zIP|, never negative */
  gap: number;
  x: Vec3;
  integral: boolean;
};

export function phaseAt(step: number, solvedAt: number, total: number): PhaseLabel {
  if (step === 0) return "Relaxation";
  if (step < solvedAt) return "Cutting";
  if (step === solvedAt) return "Solved";
  if (step === total) return "Integer hull";
  return "Finishing the hull";
}

export function stepInfo(inst: HullInstance, step: number): StepInfo {
  const total = inst.states.length - 1;
  const k = Math.max(0, Math.min(total, step));
  const { x, z } = inst.states[k].opt;
  return {
    step: k,
    total,
    solvedAt: inst.solvedAt,
    phase: phaseAt(k, inst.solvedAt, total),
    z,
    zIP: inst.zIP,
    gap: Math.max(0, (z - inst.zIP) / Math.abs(inst.zIP)),
    x,
    integral: integral(x),
  };
}

/* "(4, 3, 4)" for lattice points, "(4.80, 3.96, 2.62)" otherwise. */
export function formatPoint(x: Vec3): string {
  const t = x.map((v) => (Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : v.toFixed(2)));
  return `(${t.join(", ")})`;
}

export const formatBound = (z: number) => z.toFixed(2);

/* One decimal, as the brief asks, except that a gap under 1% gets two, so
   "0.0%" only ever means the bound is tight. (It can be tight a step before
   the solve, when the LP optimum is a fractional corner of an optimal edge.) */
export function formatGap(gap: number): string {
  const pct = gap * 100;
  return `${pct < 1 && gap > 0 ? pct.toFixed(2) : pct.toFixed(1)}%`;
}
