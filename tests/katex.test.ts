/*
  Every formula on the site renders (brief 6.2). rehype-katex turns a bad
  formula into red .katex-error text and the build still passes, so this
  renders each one with KaTeX directly, strictly, and fails on any error.
*/

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import katex from "katex";
import { describe, expect, it } from "vitest";

const CONTENT = join(__dirname, "..", "src/content");
const files = [
  ...readdirSync(join(CONTENT, "cases")).map((f) => join(CONTENT, "cases", f)),
  join(CONTENT, "colophon.mdx"),
].filter((f) => f.endsWith(".mdx"));

function formulas(src: string) {
  const s = src.replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  const display = [...s.matchAll(/\$\$([\s\S]+?)\$\$/g)].map((m) => ({ tex: m[1], displayMode: true }));
  const inline = [...s.replace(/\$\$[\s\S]+?\$\$/g, "").matchAll(/\$([^$\n]+)\$/g)].map((m) => ({
    tex: m[1],
    displayMode: false,
  }));
  return [...display, ...inline];
}

describe("formulas", () => {
  const all = files.flatMap((f) => formulas(readFileSync(f, "utf8")).map((x) => ({ ...x, file: f })));

  it("finds the TFRT formulas", () => {
    expect(all.length).toBeGreaterThan(20);
  });

  it.each(all.map((x) => [x.tex.trim().slice(0, 50), x] as const))("renders %s", (_, x) => {
    expect(() => katex.renderToString(x.tex, { displayMode: x.displayMode, strict: true, throwOnError: true })).not.toThrow();
  });
});
