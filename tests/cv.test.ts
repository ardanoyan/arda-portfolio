/*
  The CV register (brief 7.8 and 11): Arda's CV without the phone number and
  the GPA, with the lines that wait on a fact gated, and team work credited.
*/

import { describe, expect, it } from "vitest";
import { cv } from "@/content/cv";

const text = JSON.stringify(cv);
const lines = [...cv.summary, ...cv.skills, ...[...cv.experience, ...cv.projects].flatMap((e) => e.bullets)];

describe("the CV", () => {
  /* structural patterns only: the real digits never go into the repository */
  it("has no phone number and no GPA", () => {
    expect(text).not.toMatch(/\+\d{1,3}[\s\d-]{6,}\d/);
    expect(text).not.toMatch(/\b0?\d{3,4}[\s-]?\d{3}[\s-]?\d{4}\b/);
    expect(text).not.toMatch(/\bC?GPA\b|\b\d\.\d{2}\s*\/\s*4(?:\.0{1,2})?\b/);
  });

  it("uses the site's only email and never the private address", () => {
    expect(text).not.toContain("gmail");
  });

  it("gates the ZIB bullets, the work authorisation and the Hayat Finans bullets", () => {
    const gated = (re: RegExp) => lines.filter((l) => re.test(l.text));
    for (const l of gated(/log-sum-exp|oracle|min-max robust/)) expect(l.facts).toContain("zibWork");
    for (const l of gated(/sponsorship/)) expect(l.facts).toContain("workAuth");
    for (const l of cv.projects.find((p) => p.title.startsWith("Income Prediction"))!.bullets) {
      expect(l.facts).toContain("hayatMyPart");
    }
  });

  it("credits the Hayat Finans project to a team of six (brief 1.2)", () => {
    expect(cv.projects.find((p) => p.title.startsWith("Income Prediction"))!.org).toMatch(/Team of six/);
  });
});
