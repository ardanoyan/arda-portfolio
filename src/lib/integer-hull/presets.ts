/*
  The 30 Integer Hull instances, as [seed, attempt] pairs (brief section 8.2).
  Searching for a new instance at runtime takes up to 600 attempts, which is
  too slow on phones; replaying a known attempt takes a few milliseconds.
*/

import { instance, type HullInstance } from "./geometry";

export const PRESETS: readonly (readonly [seed: number, attempt: number])[] = [
  [19, 1], [23, 24], [60, 5], [63, 1], [28, 10], [32, 7], [46, 10], [21, 12], [35, 12], [68, 18],
  [67, 18], [25, 19], [41, 21], [59, 24], [65, 30], [58, 37], [61, 38], [15, 43], [30, 43], [42, 47],
  [53, 49], [69, 51], [7, 56], [51, 57], [29, 58], [3, 61], [6, 62], [14, 67], [20, 69], [52, 71],
];

/* Any integer index, wrapped into the preset list (so "New block" can just count up). */
export function presetIndex(i: number): number {
  return ((i % PRESETS.length) + PRESETS.length) % PRESETS.length;
}

export function presetInstance(i: number): HullInstance {
  const [seed, attempt] = PRESETS[presetIndex(i)];
  const inst = instance(seed, attempt);
  /* every preset is checked by tests/integer-hull.test.ts, so this never fires */
  if (!inst) throw new Error(`Integer Hull preset ${seed}/${attempt} did not replay`);
  return inst;
}
