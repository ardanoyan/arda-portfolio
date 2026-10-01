/*
  Single source of light-weight site config. Content data files
  (one per case study) arrive in Phase 3; this holds navigation,
  identity, and the three fields behind the signature mark.
*/

export type NavItem = {
  label: string;
  href: string;
  /* Set while a route is still a labeled placeholder */
  wip?: boolean;
};

export type Field = {
  key: "opt" | "fin" | "art";
  label: string;
  short: string;
  color: string;
};

/*
  Resolves to the Vercel production URL when deployed, a custom domain
  when NEXT_PUBLIC_SITE_URL is set, and the future domain otherwise.
*/
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://ardanoyan.com");

export const site = {
  name: "Arda Noyan Karaşoğlu",
  role: "Data and optimization analyst",
  location: "Berlin",
  url: siteUrl,
  tagline:
    "Models by day; websites, paintings, and sculptures the rest of the time.",
  email: "ardakarasoglu@gmail.com",
  linkedin: "https://www.linkedin.com/in/ardanoyankarasoglu",
} as const;

export const nav: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Research", href: "/research" },
  { label: "About", href: "/about" },
];

export const fields: Field[] = [
  {
    key: "opt",
    label: "Optimization and data",
    short: "Optimization",
    color: "var(--color-field-opt)",
  },
  {
    key: "fin",
    label: "Quantitative finance",
    short: "Finance",
    color: "var(--color-field-fin)",
  },
  {
    key: "art",
    label: "Design and visual art",
    short: "Design",
    color: "var(--color-field-art)",
  },
];
