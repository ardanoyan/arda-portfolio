/*
  Parity: the TypeScript port against the prototype's own `IH` module.
  The brief says the prototype's logic is correct and tested, so the port
  must reproduce it exactly: same instance search, same states, bit for bit.
  The IIFE is lifted out of design/concept.html and evaluated as-is.
*/

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { instance } from "@/lib/integer-hull/geometry";
import { PRESETS } from "@/lib/integer-hull/presets";

const CONCEPT = new URL("../design/concept.html", import.meta.url);
const hasConcept = existsSync(CONCEPT);

type Proto = { instance: (seed: number, attempt?: number) => unknown };

function loadPrototype(): Proto {
  const html = readFileSync(CONCEPT, "utf8");
  const start = html.indexOf("const IH = (() => {");
  const end = html.indexOf("})();", start) + "})();".length;
  if (start < 0 || end <= start) throw new Error("IH module not found in concept.html");
  return new Function(`${html.slice(start, end)}\nreturn IH;`)() as Proto;
}

describe.skipIf(!hasConcept)("parity with design/concept.html", () => {
  const IH = hasConcept ? loadPrototype() : null!;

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
