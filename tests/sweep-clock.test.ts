import { describe, expect, it } from "vitest";
import {
  GRID,
  MAX_FRAME_STEP,
  MS_PER_OFFSET,
  newClock,
  tick,
} from "@/lib/pieces/roof";

const TOTAL = GRID * GRID;
/* the sweep needs this much visible time to reach the last offset */
const SWEEP_MS = (TOTAL - 1) * MS_PER_OFFSET;

/* Drive the clock with frames at the given timestamps; return each result. */
function play(times: number[], reduced = false) {
  const c = newClock(reduced);
  return { c, ks: times.map((t) => tick(c, t, TOTAL)) };
}

const frames = (from: number, count: number, dt: number) =>
  Array.from({ length: count }, (_, i) => from + i * dt);

describe("roof sweep clock", () => {
  it("finishes in about 1.8 seconds at 60 fps", () => {
    const { c } = play(frames(1000, 140, 1000 / 60));
    expect(c.done).toBe(true);
    expect(SWEEP_MS).toBe(1785);
  });

  it("shows every frame's offset in order, never going backwards", () => {
    const { ks } = play(frames(1000, 140, 1000 / 60));
    const shown = ks.filter((k) => k >= 0);
    for (let i = 1; i < shown.length; i++)
      expect(shown[i]).toBeGreaterThanOrEqual(shown[i - 1]);
    expect(shown[0]).toBe(0);
  });

  it("does not skip ahead after a long off-screen pause", () => {
    /* 10 frames, then the visitor scrolls away for 30 s, then returns */
    const before = frames(1000, 10, 1000 / 60);
    const after = frames(before.at(-1)! + 30_000, 2, 1000 / 60);
    const { ks } = play([...before, ...after]);
    const kBefore = ks[9];
    const kAfter = ks[10];
    /* one clamped step, not 30 seconds' worth */
    expect(kAfter - kBefore).toBeLessThanOrEqual(
      Math.ceil(MAX_FRAME_STEP / MS_PER_OFFSET),
    );
    expect(kAfter).toBeGreaterThanOrEqual(0);
  });

  it("still finishes on a slow device at 5 fps", () => {
    const needed = Math.ceil(SWEEP_MS / MAX_FRAME_STEP) + 2;
    const { c } = play(frames(1000, needed, 200));
    expect(c.done).toBe(true);
  });

  it("starts settled under reduced motion", () => {
    const { c, ks } = play([1000, 1016]);
    expect(play([1000], true).c.done).toBe(true);
    expect(play([1000], true).ks).toEqual([-1]);
    expect(ks[0]).toBe(0);
    expect(c.done).toBe(false);
  });

  it("stays settled once done", () => {
    const { c } = play(frames(1000, 140, 1000 / 60));
    expect(tick(c, 999_999, TOTAL)).toBe(-1);
  });
});
