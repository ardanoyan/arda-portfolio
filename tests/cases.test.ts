/*
  Case pages (brief 6.2): one per work row, each with the sections the brief
  asks for, and every number that rests on a fact awaiting sign-off inside a
  gate, so it cannot reach a production build.
*/

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { facts, type Fact } from "@/content/facts";
import { caseMeta, workRows } from "@/content/site";
import { caseBodies, caseBySlug, caseSlugs } from "@/lib/cases";

const body = (slug: string) => readFileSync(join(__dirname, "..", "src/content/cases", `${slug}.mdx`), "utf8");

/* the MDX with every gated part and comment taken out: what a production build can show */
const ungated = (s: string) =>
  s
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<G\b[^>]*>[\s\S]*?<\/G>/g, "")
    .replace(/<FactP\b[^>]*\/>/g, "")
    .replace(/<Todo>[\s\S]*?<\/Todo>/g, "");

const pending = Object.entries(facts as Record<string, Fact>).filter(([, f]) => f.status === "confirm");

describe("case pages", () => {
  it("has a page, meta and an MDX body for every work row, in row order", () => {
    expect(caseSlugs).toEqual(workRows.map((r) => r.slug));
    for (const slug of caseSlugs) {
      expect(caseMeta[slug], slug).toBeDefined();
      expect(caseBodies[slug], slug).toBeTypeOf("function");
    }
  });

  it("finds a case with neighbours that wrap around, and nothing for an unknown slug", () => {
    const first = caseBySlug(caseSlugs[0])!;
    expect(first.prev.slug).toBe(caseSlugs.at(-1));
    expect(first.next.slug).toBe(caseSlugs[1]);
    expect(caseBySlug("nope")).toBeNull();
  });

  it.each(caseSlugs)("%s has Problem, Method, Result and My part (brief 6.2)", (slug) => {
    const s = body(slug);
    for (const title of ["Problem", "Method", "Result", "My part", "What I would do next"]) {
      expect(s, title).toContain(`<Section title="${title}"`);
    }
  });

  it.each(caseSlugs)("%s quotes no unconfirmed fact outside a gate", (slug) => {
    const open = ungated(body(slug));
    for (const [key, f] of pending) {
      for (const needle of [f.value, ...(f.audit ?? [])]) {
        expect(open.includes(needle), `${key} via "${needle}"`).toBe(false);
      }
    }
  });

  it("links only to routes and anchors that exist", () => {
    const known = new Set(["/pieces/integer-hull", "/#piece-zigzag", "/#piece-roof-packing", "/#work", "/cv"]);
    for (const slug of caseSlugs) {
      for (const l of caseMeta[slug].links) expect(known.has(l.href), l.href).toBe(true);
      for (const [, href] of body(slug).matchAll(/\]\((\/[^)]*)\)/g)) expect(known.has(href), href).toBe(true);
    }
  });

  /* formulas come only from Arda's reports: the IE 490 report and the HYFGT booklet */
  it("writes formulas only where Arda's material has them (brief 6.2)", () => {
    const withReports = ["robust-radiotherapy-scheduling", "income-prediction-digital-bank"];
    for (const slug of caseSlugs) {
      const hasMath = /\$/.test(body(slug).replace(/\{\/\*[\s\S]*?\*\/\}/g, ""));
      expect(hasMath, slug).toBe(withReports.includes(slug));
    }
  });
});
