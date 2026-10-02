/*
  Studies (brief 6.3, 7.3a and the section 11 check): no study renders unless
  it is done, a done study cannot ship without everything the brief requires,
  and the drawer lays its cards out as the brief's tables say.
*/

import { describe, expect, it } from "vitest";
import { STUDY_GROUPS, studies, type Study } from "@/content/studies";
import { SKETCHES } from "@/components/studies/sketches";
import {
  arrangeGroup,
  assertStudies,
  creditParts,
  showPlanned,
  studyGroups,
  studyProblems,
  visibleStudies,
} from "@/lib/studies";

const wideSketch = (name: Study["sketch"]) => !!SKETCHES[name].wide;

const done: Study = {
  ...studies[0],
  status: "done",
  creditChecked: true,
  originalUrl: "https://example.org/paper",
  whatIBuilt: "A benchmark harness that reruns two settings under load.",
  result: "Wall time flipped 7 of 25 verdicts; instruction counts flipped none (25 instances).",
  figure: { src: "/studies/s10.svg", panorama: "/studies/s10-wide.svg", alt: "Verdict flips per load level." },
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
      expect(s.credit.startsWith("After "), s.code).toBe(true);
      for (const part of creditParts(s.credit).filter((p) => p.title)) {
        expect(s.title.toLowerCase(), s.code).not.toBe(part.text.toLowerCase());
      }
    }
  });

  it("gives every study its own sketch, a unique code and slug, and a known group", () => {
    expect(new Set(studies.map((s) => s.sketch)).size).toBe(12);
    expect(new Set(studies.map((s) => s.slug)).size).toBe(12);
    expect(new Set(studies.map((s) => s.code)).size).toBe(12);
    for (const s of studies) {
      expect(Object.keys(STUDY_GROUPS)).toContain(s.group);
      expect(SKETCHES).toHaveProperty(s.sketch);
    }
  });
});

describe("the gate", () => {
  it("is off in this test run (no NEXT_PUBLIC_SHOW_PLANNED)", () => {
    expect(showPlanned).toBe(false);
  });

  it("shows nothing while no study is done", () => {
    expect(visibleStudies(false)).toEqual([]);
    expect(studyGroups(false)).toEqual([]);
  });

  it("previews all twelve with the flag, grouped in the brief's order", () => {
    const groups = studyGroups(true);
    expect(groups.map((g) => g.group)).toEqual(["solver", "transport", "science"]);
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
    ["no result figure", { figure: undefined }, /figure is missing/],
    ["a figure without alt text", { figure: { src: "/f.svg", alt: "" } }, /alt text/],
    ["no repo link", { repoUrl: undefined }, /repoUrl/],
  ] as const)("fails the build with %s", (_, patch, message) => {
    const broken = { ...done, ...patch } as Study;
    expect(studyProblems(broken).join("; ")).toMatch(message);
    expect(() => assertStudies([broken])).toThrow(message);
  });

  it("fails the build on a duplicate slug or code", () => {
    expect(() => assertStudies([done, { ...done, code: "S99" }])).toThrow(/duplicate slug/);
    expect(() => assertStudies([done, { ...done, slug: "other" }])).toThrow(/duplicate code/);
  });
});

describe("the drawer layout", () => {
  const spans = (n: number) => {
    const list = studies.filter((s) => s.group === "science").concat(studies).slice(0, n);
    const cards = arrangeGroup(list, () => false);
    return { s3: cards.map((c) => c.span3), s2: cards.map((c) => c.span2) };
  };

  it.each([
    [1, [3], [2]],
    [2, [2, 1], [1, 1]],
    [3, [1, 1, 1], [2, 1, 1]],
    [4, [2, 1, 1, 2], [2, 1, 1, 2]],
    [5, [2, 1, 1, 1, 1], [2, 1, 1, 1, 1]],
  ])("follows the brief's tables for %i studies", (n, s3, s2) => {
    expect(spans(n)).toEqual({ s3, s2 });
  });

  it("reproduces the prototype: S10 wide; S1 and S12 wide; S4 wide at two columns", () => {
    const cards = (g: Study["group"]) =>
      arrangeGroup(studies.filter((s) => s.group === g), wideSketch).map((c) => `${c.study.code}:${c.span3}/${c.span2}`);
    expect(cards("solver")).toEqual(["S10:2/2", "S6:1/1", "S8:1/1", "S7:1/1", "S11:1/1"]);
    expect(cards("transport")).toEqual(["S1:2/2", "S2:1/1", "S3:1/1", "S12:2/2"]);
    expect(cards("science")).toEqual(["S4:1/2", "S5:1/1", "S9:1/1"]);
  });

  it("gives a wide slot to a done study with a panorama figure, and keeps the rest in order", () => {
    const list = [studies[1], studies[2], { ...done, code: "S10" }];
    expect(arrangeGroup(list, () => false).map((c) => c.study.code)).toEqual(["S10", "S6", "S8"]);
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
