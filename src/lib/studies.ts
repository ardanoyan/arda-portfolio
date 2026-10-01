import { STUDY_GROUPS, studies, type Study, type StudyGroup } from "@/content/studies";

/*
  The studies gate (brief 6.3). In production only "done" studies render,
  and the section and its nav link disappear while there are none. In
  development planned ones show too, so the section can be designed before
  the first study is finished.

  A done study that is missing anything the brief requires fails the build:
  this module checks every study when it is first imported.
*/

const isDev = process.env.NODE_ENV !== "production";

const isUrl = (u?: string) => !!u && /^https:\/\/\S+$/.test(u);

/** What is wrong with a study, empty when it may render. */
export function studyProblems(s: Study): string[] {
  const p: string[] = [];
  if (!s.title.trim()) p.push("title is empty");
  if (!s.credit.trim()) p.push("credit is empty");
  if (!s.plan.trim()) p.push("plan is empty");
  if (!STUDY_GROUPS.includes(s.group)) p.push(`unknown group "${s.group}"`);
  if (s.status !== "done") return p;
  if (!s.creditChecked) p.push("credit not yet checked against the published work");
  if (!isUrl(s.originalUrl)) p.push("originalUrl must be an https link to the original work");
  if (!s.whatIBuilt?.trim()) p.push("whatIBuilt is empty");
  if (!s.result?.trim() || !/\d/.test(s.result)) p.push("result must state a number with the instance size");
  if (!isUrl(s.repoUrl)) p.push("repoUrl must be an https link to the repo");
  if (s.figure && !s.figure.alt.trim()) p.push("figure needs alt text");
  return p;
}

export function assertStudies(list: Study[] = studies): void {
  const slugs = new Set<string>();
  const errors: string[] = [];
  for (const s of list) {
    if (slugs.has(s.slug)) errors.push(`${s.id}: duplicate slug "${s.slug}"`);
    slugs.add(s.slug);
    for (const problem of studyProblems(s)) errors.push(`${s.id} ${s.slug}: ${problem}`);
  }
  if (errors.length) throw new Error(`Studies are not ready to publish:\n  ${errors.join("\n  ")}`);
}

assertStudies();

export function visibleStudies(dev: boolean = isDev, list: Study[] = studies): Study[] {
  return list.filter((s) => dev || s.status === "done");
}

/** Visible studies by theme, in the brief's order; empty themes are left out. */
export function studyGroups(dev: boolean = isDev, list: Study[] = studies): { group: StudyGroup; studies: Study[] }[] {
  const shown = visibleStudies(dev, list);
  return STUDY_GROUPS.map((group) => ({ group, studies: shown.filter((s) => s.group === group) })).filter(
    (g) => g.studies.length > 0,
  );
}

export const hasVisibleStudies = (dev: boolean = isDev) => visibleStudies(dev).length > 0;

/** "After *Title* by ..." as parts, the odd ones being the original title (italic). */
export function creditParts(credit: string): { text: string; title: boolean }[] {
  return credit.split("*").map((text, i) => ({ text, title: i % 2 === 1 }));
}
