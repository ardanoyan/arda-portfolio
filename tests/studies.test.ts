/*
  Studies (brief 6.3, 7.3a and the section 11 check): no study renders
  unless it is done, and a done study cannot ship without its credit check,
  original-work link, what-I-built, result with instance size, and repo.
*/

import { describe, expect, it } from "vitest";
import { STUDY_GROUPS, studies, type Study } from "@/content/studies";
import { assertStudies, creditParts, studyGroups, studyProblems, visibleStudies } from "@/lib/studies";

const done: Study = {
  ...studies[0],
  status: "done",
  creditChecked: true,
  originalUrl: "https://example.org/paper",
  whatIBuilt: "A benchmark harness that reruns two settings under load.",
  result: "Wall time flipped 7 of 25 verdicts; instruction counts flipped none (25 instances).",
  repoUrl: "https://github.com/example/study",
};

describe("the studies register", () => {
  it("holds the prototype's twelve studies, all planned and all valid", () => {
    expect(studies).toHaveLength(12);
    expect(studies.every((s) => s.status === "planned")).toBe(true);
    expect(() => assertStudies()).not.toThrow();
  });

  it("credits every study as a reproduction: 'After ...', never the paper's title as Arda's", () => {
    for (const s of studies) {
      expect(s.credit.startsWith("After "), s.id).toBe(true);
      for (const part of creditParts(s.credit).filter((p) => p.title)) {
        expect(s.title.toLowerCase(), s.id).not.toBe(part.text.toLowerCase());
      }
    }
  });

  it("has unique slugs and ids, and known groups", () => {
    expect(new Set(studies.map((s) => s.slug)).size).toBe(studies.length);
    expect(new Set(studies.map((s) => s.id)).size).toBe(studies.length);
    for (const s of studies) expect(STUDY_GROUPS).toContain(s.group);
  });
});

describe("the production gate", () => {
  it("shows nothing in production while no study is done", () => {
    expect(visibleStudies(false)).toEqual([]);
    expect(studyGroups(false)).toEqual([]);
  });

  it("previews every study in development, grouped in the brief's order", () => {
    const groups = studyGroups(true);
    expect(groups.map((g) => g.group)).toEqual([...STUDY_GROUPS]);
    expect(groups.map((g) => g.studies.length)).toEqual([5, 4, 3]);
  });

  it("shows a done study in production, in its group only", () => {
    const list = [done, ...studies.slice(1)];
    expect(visibleStudies(false, list)).toEqual([done]);
    expect(studyGroups(false, list).map((g) => g.group)).toEqual([done.group]);
  });
});

describe("a done study", () => {
  it("passes when it has everything the brief requires", () => {
    expect(studyProblems(done)).toEqual([]);
  });

  it.each([
    ["an unchecked credit", { creditChecked: false }, /credit not yet checked/],
    ["no original-work link", { originalUrl: undefined }, /originalUrl/],
    ["a placeholder link", { originalUrl: "[LINK]" }, /originalUrl/],
    ["no what-I-built", { whatIBuilt: " " }, /whatIBuilt/],
    ["a result without a number", { result: "It worked well." }, /result/],
    ["no repo link", { repoUrl: undefined }, /repoUrl/],
    ["a figure without alt text", { figure: { src: "/f.svg", alt: "" } }, /alt text/],
  ] as const)("fails the build with %s", (_, patch, message) => {
    const broken = { ...done, ...patch } as Study;
    expect(studyProblems(broken).join("; ")).toMatch(message);
    expect(() => assertStudies([broken])).toThrow(message);
  });

  it("fails the build on a duplicate slug", () => {
    expect(() => assertStudies([done, { ...done, id: "S99" }])).toThrow(/duplicate slug/);
  });
});

describe("creditParts", () => {
  it("splits the original title out for italics", () => {
    expect(creditParts("After *A Title* by X (ZIB).")).toEqual([
      { text: "After ", title: false },
      { text: "A Title", title: true },
      { text: " by X (ZIB).", title: false },
    ]);
  });
});
