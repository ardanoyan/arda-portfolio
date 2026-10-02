import { STUDY_GROUPS, studies, type Study, type StudyGroup } from "@/content/studies";

/*
  The studies gate and layout (brief 6.3 and 7.3a).

  Production shows only done studies; the section and its nav link vanish
  while there are none. With NEXT_PUBLIC_SHOW_PLANNED=1 in local development
  the planned ones show too, with their sketches, so the drawer can be
  reviewed with all twelve. Never in a production or preview build: both run
  with NODE_ENV=production.

  A done study missing anything the brief requires fails the build: this
  module checks every study when it is first imported.
*/

export const showPlanned =
  process.env.NEXT_PUBLIC_SHOW_PLANNED === "1" && process.env.NODE_ENV !== "production";

const isUrl = (u?: string) => !!u && /^https:\/\/\S+$/.test(u);

/** What is wrong with a study, empty when it may render. */
export function studyProblems(s: Study): string[] {
  const p: string[] = [];
  if (!s.title.trim()) p.push("title is empty");
  if (!s.credit.trim()) p.push("credit is empty");
  if (!s.plan.trim()) p.push("plan is empty");
  if (!(s.group in STUDY_GROUPS)) p.push(`unknown group "${s.group}"`);
  if (s.status !== "done") return p;
  if (!s.creditChecked) p.push("credit not yet checked against the published work");
  if (!isUrl(s.originalUrl)) p.push("originalUrl must be an https link to the original work");
  if (!s.whatIBuilt?.trim()) p.push("whatIBuilt is empty");
  if (!s.result?.trim() || !/\d/.test(s.result)) p.push("result must state a number with the instance size");
  if (!s.figure?.src.trim()) p.push("figure is missing: a done study shows its real result");
  else if (!s.figure.alt.trim()) p.push("figure needs alt text");
  if (!isUrl(s.repoUrl)) p.push("repoUrl must be an https link to the repo");
  return p;
}

export function assertStudies(list: Study[] = studies): void {
  const seen = new Set<string>();
  const errors: string[] = [];
  for (const s of list) {
    for (const key of [`slug ${s.slug}`, `code ${s.code}`]) {
      if (seen.has(key)) errors.push(`${s.code}: duplicate ${key}`);
      seen.add(key);
    }
    for (const problem of studyProblems(s)) errors.push(`${s.code} ${s.slug}: ${problem}`);
  }
  if (errors.length) throw new Error(`Studies are not ready to publish:\n  ${errors.join("\n  ")}`);
}

assertStudies();

export function visibleStudies(planned: boolean = showPlanned, list: Study[] = studies): Study[] {
  return list.filter((s) => planned || s.status === "done");
}

export const hasVisibleStudies = (planned: boolean = showPlanned) => visibleStudies(planned).length > 0;

/* ---------- layout (brief 7.3a, "Which cards are wide") ---------- */

export type Card = {
  study: Study;
  /* columns spanned in the 3-column grid; 3 is the feature card (plate 1 to 2, text 3) */
  span3: 1 | 2 | 3;
  /* columns spanned in the 2-column grid, at 1040px and below */
  span2: 1 | 2;
};

const SPANS3: Record<number, Card["span3"][]> = {
  1: [3],
  2: [2, 1],
  3: [1, 1, 1],
  4: [2, 1, 1, 2],
  5: [2, 1, 1, 1, 1],
};
const SPANS2: Record<number, Card["span2"][]> = {
  1: [2],
  2: [1, 1],
  3: [2, 1, 1],
  4: [2, 1, 1, 2],
  5: [2, 1, 1, 1, 1],
};

/** Prefers a wide slot: a done study with a panorama figure, or a planned one whose sketch runs over time. */
export const prefersWide = (s: Study, wideSketch: (name: Study["sketch"]) => boolean) =>
  s.status === "done" ? !!s.figure?.panorama : wideSketch(s.sketch);

/**
 * Cards for one group in reading order. The wide slots sit in the same places
 * in both tables (the first card, plus the fourth when there are four), so one
 * DOM order serves both breakpoints; studies that prefer a wide slot move into
 * those places and everything else keeps its order. Groups larger than five
 * continue with single cards.
 */
export function arrangeGroup(list: Study[], wideSketch: (name: Study["sketch"]) => boolean): Card[] {
  const n = list.length;
  const s3 = SPANS3[n] ?? [...SPANS3[5], ...Array<1>(Math.max(0, n - 5)).fill(1)];
  const s2 = SPANS2[n] ?? [...SPANS2[5], ...Array<1>(Math.max(0, n - 5)).fill(1)];
  const wideSlots = s3.map((_, i) => i).filter((i) => s3[i] > 1 || s2[i] > 1);
  const wantWide = list.filter((s) => prefersWide(s, wideSketch));
  const rest = list.filter((s) => !prefersWide(s, wideSketch));
  const order: Study[] = new Array(n);
  wideSlots.forEach((slot) => {
    const s = wantWide.shift();
    if (s) order[slot] = s;
  });
  const leftovers = [...wantWide, ...rest].sort((a, b) => list.indexOf(a) - list.indexOf(b));
  for (let i = 0; i < n; i++) if (!order[i]) order[i] = leftovers.shift()!;
  return order.map((study, i) => ({ study, span3: s3[i], span2: s2[i] }));
}

/** Visible studies by group, in the brief's order; empty groups are left out. */
export function studyGroups(
  planned: boolean = showPlanned,
  list: Study[] = studies,
): { group: StudyGroup; label: string; studies: Study[] }[] {
  const shown = visibleStudies(planned, list);
  return (Object.keys(STUDY_GROUPS) as StudyGroup[])
    .map((group) => ({ group, label: STUDY_GROUPS[group], studies: shown.filter((s) => s.group === group) }))
    .filter((g) => g.studies.length > 0);
}

/** "After *Title* by ..." as parts, the odd ones being the original title (italic). */
export function creditParts(credit: string): { text: string; title: boolean }[] {
  return credit.split("*").map((text, i) => ({ text, title: i % 2 === 1 }));
}
