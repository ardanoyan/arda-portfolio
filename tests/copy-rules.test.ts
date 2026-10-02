/*
  Copy rules (brief 1.4 and 11): no em dash anywhere in the source, none of
  the banned phrases in copy, no exclamation marks or emoji in prose. The
  build output is checked separately by scripts/publish-audit.mjs.
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const all = walk(SRC).filter((f) => /\.(ts|tsx|mdx|css)$/.test(f));
/* banned phrases are checked in every source file, page components included */
const copy = all.filter((f) => /\.(ts|tsx|mdx)$/.test(f));
const mdx = all.filter((f) => f.endsWith(".mdx"));
const read = (f: string) => readFileSync(f, "utf8");
const name = (f: string) => relative(SRC, f);

/* MDX prose without comments, JSX attributes or LaTeX (where \! is a thin space) */
const prose = (s: string) =>
  s
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\$\$[\s\S]*?\$\$/g, "")
    .replace(/\$[^$\n]+\$/g, "")
    .replace(/<[^>]+>/g, "");

describe("copy rules", () => {
  it("has no em dash in any source file", () => {
    for (const f of all) expect(read(f).includes("—"), name(f)).toBe(false);
  });

  it.each([
    ["passionate", /passionate/i],
    ["leverage", /\bleverag/i],
    ["cutting-edge", /cutting[- ]edge/i],
    ["seamless", /seamless/i],
    ["where X meets Y", /\bwhere \w+ meets \w+/i],
    ["I'm a ... who loves", /\bI'?m an? [^.]{0,60}\bwho loves\b/i],
  ])("never says %s in copy", (_, re) => {
    for (const f of copy) expect(re.test(read(f)), name(f)).toBe(false);
  });

  it("has no exclamation marks or emoji in MDX prose", () => {
    for (const f of mdx) {
      const text = prose(read(f));
      expect(text.includes("!"), name(f)).toBe(false);
      expect(/\p{Extended_Pictographic}/u.test(text), name(f)).toBe(false);
    }
  });
});
