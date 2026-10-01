/*
  Selected work. Covers are the supplied line illustrations in
  /public/illustrations. Mori Yaki is named and linked per Arda's
  direct instruction (2026-07-12). AI Style Mirror and Suh Atelier
  links still wait on their verify-checklist items.
*/

export type WorkItem = {
  slug: string;
  title: string;
  year: string;
  role: string;
  blurb: string;
  cover: string;
  /* Set when the cover is a real capture rather than a line illustration */
  coverAlt?: string;
  tags: string[];
  href?: string;
  status?: string;
  /* Internal verify note, not rendered publicly */
  flag?: string;
};

export const work: WorkItem[] = [
  {
    slug: "mori-yaki",
    title: "Mori Yaki",
    year: "2026",
    role: "Design and build",
    blurb:
      "A premium website for a Japanese robatayaki and sushi restaurant in Sarıyer, Istanbul. Orchestrated intro, ember motion, video hero, bilingual content (TR/EN), and a headless CMS so the client edits independently.",
    cover: "/work/mori-yaki-cover.jpg",
    coverAlt:
      "Mori Yaki live site intro: a gold line-art dragon seal over ember black",
    tags: ["Next.js", "Sanity", "Motion"],
    href: "https://mori-yaki-arda-bruno-projects.vercel.app",
    status: "In progress",
  },
  {
    slug: "ai-style-mirror",
    title: "AI Style Mirror",
    year: "2026",
    role: "Concept, product design, build",
    blurb:
      "An AI men's style assistant for the Turkish market, built as a Next.js PWA demo for investor testing. Two layers: an affiliate product catalog and a recommendation engine.",
    cover: "/illustrations/cover-ai-style-mirror.svg",
    tags: ["Next.js", "PWA", "Product"],
    status: "Demo",
    flag: "Live demo URL and investor mentions pending.",
  },
];
