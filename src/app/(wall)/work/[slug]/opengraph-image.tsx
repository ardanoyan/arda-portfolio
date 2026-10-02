import { notFound } from "next/navigation";
import { facts } from "@/content/facts";
import { caseBySlug, caseSlugs } from "@/lib/cases";
import { ogSize, ogType, wallImage } from "@/lib/og";

/* A case page's share image: its title on the wall (brief 10). */
export const alt = `A case study by ${facts.name.value}`;
export const size = ogSize;
export const contentType = ogType;

export const dynamicParams = false;

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const c = caseBySlug((await params).slug);
  if (!c) notFound();
  /* team work names the team next to Arda (brief 1.2) */
  const line = [facts.name.value, `${c.row.kind}, ${c.row.year}`, c.meta.credit].filter(Boolean).join(". ");
  return wallImage(c.row.title, `${line}.`);
}
