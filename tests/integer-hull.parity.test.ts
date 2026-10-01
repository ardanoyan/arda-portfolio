/*
  Parity: the TypeScript port against the prototype's own `IH` module.
  The brief says the prototype's logic is correct and tested, so the port
  must reproduce it exactly: same instance search, same states, bit for bit.
  The IIFE is read from design/src/geometry.js (the prototype's readable
  source; concept.html is a bundle of it) and evaluated as-is.
*/

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { instance } from "@/lib/integer-hull/geometry";
import { PRESETS } from "@/lib/integer-hull/presets";

const SOURCE = new URL("../design/src/geometry.js", import.meta.url);
const hasSource = existsSync(SOURCE);

type Proto = { instance: (seed: number, attempt?: number) => unknown };

function loadPrototype(): Proto {
  const js = readFileSync(SOURCE, "utf8");
  const start = js.indexOf("const IH = (() => {");
  const end = js.indexOf("})();", start) + "})();".length;
  if (start < 0 || end <= start) throw new Error("IH module not found in design/src/geometry.js");
  return new Function(`${js.slice(start, end)}\nreturn IH;`)() as Proto;
}

describe.skipIf(!hasSource)("parity with the prototype (design/src/geometry.js)", () => {
  const IH = hasSource ? loadPrototype() : null!;

  it.each(PRESETS.map(([s, a]) => [s, a]))("preset [%i, %i] replays identically", (s, a) => {
    expect(instance(s, a)).toStrictEqual(IH.instance(s, a));
  });

  it.each(PRESETS.map(([s]) => [s]))("seed %i: the full search picks the same attempt", (s) => {
    const ours = instance(s);
    const theirs = IH.instance(s) as { attempt: number } | null;
    expect(ours?.attempt).toBe(theirs?.attempt);
    expect(ours).toStrictEqual(theirs);
  });
});
