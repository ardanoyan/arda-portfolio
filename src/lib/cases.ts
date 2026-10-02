import type { MDXContent } from "mdx/types";
import { caseMeta, workRows, type CaseMeta, type WorkRow } from "@/content/site";

/* Case pages (brief 6.2): one per work row, in the row order of the home page. */

/* Each body is its own chunk, loaded by its own page. */
export const caseBodies: Record<string, () => Promise<{ default: MDXContent }>> = {
  "robust-radiotherapy-scheduling": () => import("@/content/cases/robust-radiotherapy-scheduling.mdx"),
  "income-prediction-digital-bank": () => import("@/content/cases/income-prediction-digital-bank.mdx"),
  "branch-reporting-sql": () => import("@/content/cases/branch-reporting-sql.mdx"),
  pvhane: () => import("@/content/cases/pvhane.mdx"),
};

export type Case = { row: WorkRow; meta: CaseMeta; prev: WorkRow; next: WorkRow };

/** The case for a slug with its neighbours (wrapping around), or null. */
export function caseBySlug(slug: string): Case | null {
  const i = workRows.findIndex((r) => r.slug === slug);
  if (i < 0 || !caseMeta[slug]) return null;
  const n = workRows.length;
  return { row: workRows[i], meta: caseMeta[slug], prev: workRows[(i - 1 + n) % n], next: workRows[(i + 1) % n] };
}

export const caseSlugs = workRows.map((r) => r.slug);
