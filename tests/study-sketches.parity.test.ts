/*
  Parity: the twelve study sketches against the prototype (brief 9: "unchanged
  in behaviour"). design/src/studies-art.js is evaluated as-is; both versions
  draw into a recording canvas context, the same sizes and the same sequence
  of times, and every call and every style change must match exactly.
*/

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SKETCHES, type SketchName } from "@/components/studies/sketches";
import type { Sketch } from "@/components/studies/sketches/common";

const SOURCE = new URL("../design/src/studies-art.js", import.meta.url);
const hasSource = existsSync(SOURCE);

type Art = { init(): unknown; draw(ctx: unknown, w: number, h: number, t: number, s: unknown): void; still?: number };

function loadPrototype(): Record<SketchName, Art> {
  const js = readFileSync(SOURCE, "utf8");
  return (new Function(`${js}\nreturn StudyArt;`)() as { ART: Record<SketchName, Art> }).ART;
}

/* A canvas context that writes down everything asked of it. */
function recorder() {
  const log: unknown[] = [];
  const methods = [
    "fillText", "beginPath", "moveTo", "lineTo", "closePath", "fill", "stroke",
    "arc", "fillRect", "strokeRect", "setLineDash",
  ];
  const ctx: Record<string, unknown> = {};
  for (const m of methods) ctx[m] = (...args: unknown[]) => log.push([m, ...args]);
  for (const p of ["font", "fillStyle", "strokeStyle", "lineWidth", "globalAlpha"]) {
    Object.defineProperty(ctx, p, { set: (v) => log.push(["set", p, v]), get: () => undefined });
  }
  return { ctx, log };
}

/* functions (a seeded generator) are compared by what they produce, not by identity */
const plain = (s: unknown) => JSON.stringify(s, (_, v) => (typeof v === "function" ? "fn" : v));

const SIZES: [number, number][] = [
  [440, 352],
  [900, 352],
  [330, 272],
];
/* increasing, so stateful sketches (wind, surgery, pruning) see the same history */
const TIMES = [0, 0.5, 1.7, 3.3, 5.9, 7.2, 10, 12.4, 23.1, 61.7];

describe.skipIf(!hasSource)("study sketches match the prototype", () => {
  const ART = hasSource ? loadPrototype() : null!;

  it("has the same twelve sketches", () => {
    expect(Object.keys(SKETCHES).sort()).toEqual(Object.keys(ART).sort());
  });

  it.each(Object.keys(SKETCHES) as SketchName[])("%s draws identically", (name) => {
    const ours = SKETCHES[name] as Sketch<unknown>;
    const theirs = ART[name];
    expect(ours.still).toBe(theirs.still);
    for (const [w, h] of SIZES) {
      const sa = ours.init();
      const sb = theirs.init();
      expect(plain(sa)).toBe(plain(sb));
      for (const t of TIMES) {
        const a = recorder();
        const b = recorder();
        ours.draw(a.ctx as unknown as CanvasRenderingContext2D, w, h, t, sa);
        theirs.draw(b.ctx, w, h, t, sb);
        expect(a.log.length, `${name} ${w}x${h} t=${t}`).toBeGreaterThan(0);
        expect(a.log, `${name} ${w}x${h} t=${t}`).toEqual(b.log);
      }
    }
  });
});
