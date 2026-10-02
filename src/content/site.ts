/*
  Copy, ported verbatim from design/concept.html (brief section 6).
  Numbers and claims that need sourcing live in facts.ts, not here; copy
  that quotes them names the facts it rests on, so the gate can hide it.
*/

import type { FactKey } from "@/content/facts";

export const nav = [
  { label: "Work", href: "/#work" },
  /* hidden while no study is visible (brief 5); see SiteHeader */
  { label: "Studies", href: "/#studies" },
  { label: "Timeline", href: "/#timeline" },
  { label: "Pieces", href: "/#pieces" },
  { label: "Contact", href: "/#contact" },
  { label: "CV", href: "/cv" },
] as const;

export const about = {
  intro:
    "I build optimization models for decisions with hard constraints and uncertain inputs: mixed-integer and robust programs, and the data pipelines that feed them.",
  second:
    "In 2026 I was a guest researcher at the Zuse Institute Berlin, in the Interactive Optimization and Learning Lab, working with Frank-Wolfe methods and the Boscia.jl solver.",
  /* "I built" would credit the whole team-of-six Hayat Finans project to Arda
     (brief 1.2), so that clause waits on hayatMyPart, like the CV bullets. */
  before: {
    text: "Before that I built an income prediction pipeline for a digital bank and moved branch reporting at DenizBank onto SQL.",
    facts: ["hayatMyPart"] as const satisfies readonly FactKey[],
    fallback: "Before that I moved branch reporting at DenizBank onto SQL.",
  },
  openTo:
    "Open to data science, decision science and operations research roles in Berlin",
  portraitCaption: "Arda Noyan Karasoglu. Berlin, 2026.",
  moreAboutMeLabel: "More about me",
  moreAboutMe:
    "I studied industrial engineering at Bilkent University in Ankara: an ABET-accredited programme taught in English, heavy on optimization modelling, stochastic models, statistics and simulation. I graduated in June 2026. I grew up in Adana.",
  /* Language sentence, from the languages fact (German B1, latest CV). */
  languagesSentence:
    "I speak Turkish natively, English at C1 (IELTS 7.0) and German at B1, and my German is improving steadily.",
} as const;

/* Section intros, verbatim from the prototype's section heads. The work intro's
   second sentence promises "my part" on every case page, so it shows only once
   every "My part" is signed off (gated on the facts it rests on). */
export const workIntro = "Four projects, from research models to production reporting.";
export const workIntroMore = {
  text: "Each one names the problem, the method, the result and my part in it.",
  facts: ["tfrtMyPart", "hayatMyPart"] as const satisfies readonly FactKey[],
};
export const timelineIntro = "Research, industry, projects and education, newest first. Filter by kind.";

export type WorkRow = {
  slug: string;
  year: string;
  kind: "Research" | "Industry" | "Product";
  org: string;
  title: string;
  summary: string;
  bigFigure?: string;
  bigFigureLabel?: string;
  /* the facts the big figure and its label quote */
  bigFigureFacts?: readonly FactKey[];
  stack: string;
  figureCaption: string;
  figure: "uncertainty" | "bars" | "columns" | "path";
  /* a link from the row to a related piece (brief 6.2: PVhane to Roof Packing) */
  crossLink?: { text: string; href: string };
  /* the facts the figure plots, if it plots any numbers */
  figureFacts?: readonly FactKey[];
};

export const workRows: WorkRow[] = [
  {
    slug: "robust-radiotherapy-scheduling",
    year: "2025 to 2026",
    kind: "Research",
    org: "Bilkent University, IE 490. Then the Zuse Institute Berlin.",
    title: "Robust radiotherapy scheduling",
    summary:
      "A schedule for head-and-neck radiotherapy that stays good when a patient's radiobiology is only known within a range.",
    bigFigure: "14.6%",
    bigFigureLabel:
      "price of robustness on a 35-fraction, five-organ instance",
    bigFigureFacts: ["tfrtPriceOfRobustness", "tfrtInstance"],
    stack: "Python · Pyomo · Gurobi · Julia · Boscia.jl · FrankWolfe.jl",
    figureCaption:
      "Uncertainty set for one organ, schematic. A box in (α, β) cut by ratio bounds. The worst case sits at a corner, which is why duality makes the robust model tractable.",
    figure: "uncertainty",
  },
  {
    slug: "income-prediction-digital-bank",
    year: "2025 to 2026",
    kind: "Industry",
    org: "Hayat Finans with Bilkent University. Senior design, team of six.",
    title: "Income prediction for a digital bank",
    summary:
      /* Arda's latest CV says "to replace"; the HYFGT booklet lists a production
         pilot as future work, so "Replaced" (prototype copy) claimed too much */
      "A machine-learning pipeline built to replace a rule-based income estimate in a digital bank's credit onboarding.",
    bigFigure: "171% → 34%",
    bigFigureLabel: "test-set error (MAPE), old rule against LightGBM",
    bigFigureFacts: ["hayatMape"],
    stack: "R · tidymodels · glmnet · xgboost · lightgbm · Quarto · Shiny",
    figureCaption:
      "Mean absolute percentage error on the held-out test set. Lower is better. Both bars on one scale.",
    figure: "bars",
    figureFacts: ["hayatMape"],
  },
  {
    slug: "branch-reporting-sql",
    year: "2025",
    kind: "Industry",
    org:
      "DenizBank, Istanbul. Internship in branch financial performance and reporting.",
    title: "Branch reporting, rebuilt on SQL",
    summary:
      "Daily and monthly performance reporting for more than 50 branches, moved from manual spreadsheet work to queries.",
    bigFigure: "About 40%",
    bigFigureLabel: "less time to prepare the recurring reports",
    bigFigureFacts: ["denizSaving"],
    stack: "SQL · Power BI · Excel",
    figureCaption:
      "Preparation time for the recurring reports, relative. Same scale for both columns.",
    figure: "columns",
    figureFacts: ["denizSaving"],
  },
  {
    slug: "pvhane",
    year: "2026",
    kind: "Product",
    org: "Independent. Working prototype.",
    title: "PVhane: rooftop solar layouts in the browser",
    summary:
      "A web app that takes a solar dealer from an address to a roof layout, live kWp totals and an annual yield estimate.",
    stack:
      "TypeScript · Next.js · React · MapLibre GL · Terra Draw · proj4 · zod · Vitest · Playwright",
    figureCaption: "The dealer's path through the app.",
    figure: "path",
    crossLink: { text: "See the packing search in Pieces", href: "/#piece-roof-packing" },
  },
];

/*
  Case pages (brief 6.2). Title, summary, year, kind, stack, key figure and
  caption come from the work row above; the sections are MDX in
  content/cases/. "myPart" names the fact it quotes when that fact still
  needs Arda's sign-off. Links marked "todo" show only in development.
*/
export type CaseLink = { text: string; href: string; note: string };

export type CaseMeta = {
  where: string;
  team?: string;
  /* team credit for the share image, where the work was not Arda's alone */
  credit?: string;
  myPart: { text: string; facts?: readonly FactKey[] };
  links: CaseLink[];
  todo?: string;
};

export const caseMeta: Record<string, CaseMeta> = {
  "robust-radiotherapy-scheduling": {
    where: "Bilkent University, Ankara. Then the Zuse Institute Berlin.",
    team: "Advisor: Asst. Prof. Ayşenur Karagöz (Bilkent)",
    myPart: { text: "Formulation, code, experiments and report", facts: ["tfrtMyPart"] },
    links: [
      {
        text: "Integer Hull",
        href: "/pieces/integer-hull",
        note: "the cutting-plane method inside MILP solvers, as a piece you can turn",
      },
      {
        text: "Zigzag",
        href: "/#piece-zigzag",
        note: "Frank-Wolfe, the method family behind Boscia.jl, with and without away steps",
      },
    ],
    todo: "[LINK] code and the IE 490 report PDF, once Arda publishes them",
  },
  "income-prediction-digital-bank": {
    where: "Hayat Finans with Bilkent University, Ankara",
    team: "Team of six. Academic advisor: Prof. Savaş Dayanık",
    credit: "Team of six",
    myPart: { text: "[YOUR PART]", facts: ["hayatMyPart"] },
    links: [],
    todo: "[LINK] cleaned repository on synthetic data (brief 14.6)",
  },
  "branch-reporting-sql": {
    where: "DenizBank, Istanbul",
    team: "Branch Financial Performance and Reporting",
    myPart: { text: "SQL, report automation and Power BI views" },
    links: [],
  },
  pvhane: {
    where: "Independent. Working prototype.",
    myPart: { text: "The browser tool and its TypeScript layout engine" },
    links: [
      {
        text: "Roof Packing",
        href: "/#piece-roof-packing",
        note: "the grid-offset search as a small illustration, not the production engine",
      },
    ],
    todo: "[LINK] demo or repository, if Arda makes one public",
  },
};

export type TimelineRow = {
  date: string;
  title: string;
  org: string;
  tag: string;
  cat: "research" | "industry" | "project" | "education";
  href?: string;
};

export const timelineFilters = [
  "All",
  "Research",
  "Industry",
  "Projects",
  "Education",
] as const;

export const timelineRows: TimelineRow[] = [
  {
    date: "Sep 2026 to now",
    title: "PVhane, rooftop solar design web app",
    org: "Independent product",
    tag: "Project",
    cat: "project",
    href: "/work/pvhane",
  },
  {
    date: "Jul to Oct 2026",
    title:
      "Guest researcher, Interactive Optimization and Learning Lab",
    org: "Zuse Institute Berlin. Berlin",
    tag: "Research",
    cat: "research",
    href: "/work/robust-radiotherapy-scheduling",
  },
  {
    date: "Jun 2026",
    title: "B.Sc. Industrial Engineering",
    org: "Bilkent University. Ankara",
    tag: "Education",
    cat: "education",
  },
  {
    date: "Sep 2025 to Jun 2026",
    title: "Senior design project: income prediction",
    org: "Hayat Finans with Bilkent. Ankara",
    tag: "Industry",
    cat: "industry",
    href: "/work/income-prediction-digital-bank",
  },
  {
    date: "2025 to 2026",
    title: "Robust radiotherapy scheduling (IE 490)",
    org: "Bilkent University. Ankara",
    tag: "Research",
    cat: "research",
    href: "/work/robust-radiotherapy-scheduling",
  },
  {
    date: "Jul to Sep 2025",
    title: "Data analyst and finance reporting intern",
    org: "DenizBank. Istanbul",
    tag: "Industry",
    cat: "industry",
    href: "/work/branch-reporting-sql",
  },
  {
    date: "Jun to Aug 2024",
    title: "Project management intern, solar development",
    org: "Kıvanç Energy. Adana and Mersin",
    tag: "Industry",
    cat: "industry",
  },
  {
    date: "2022",
    title: "Finance intern",
    org: "QNB Finansbank. Istanbul",
    tag: "Industry",
    cat: "industry",
  },
];

export const pieces = {
  sectionTitle: "Pieces",
  sectionIntro:
    "Small interactive works made from the mathematics I use at work. They are computed live in your browser.",
  plates: [
    {
      slug: "integer-hull",
      title: "Integer Hull",
      meta: "2026 · WebGL",
      description:
        "A block of marble is cut by valid inequalities until every corner is an integer point. This is how a cutting-plane method solves an integer program.",
      linkText: "Enter the room →",
      live: false,
    },
    {
      slug: "zigzag",
      title: "Zigzag",
      meta: "2026 · Canvas",
      description:
        "Frank-Wolfe chasing a point you choose. Plain steps zigzag along the boundary. Away steps drop the wrong corner and walk straight in.",
      linkText: "",
      live: true,
    },
    {
      slug: "roof-packing",
      title: "Roof Packing",
      meta: "2026 · Canvas",
      description:
        "Modules packed into a roof around a setback and a chimney. The search tries 256 grid offsets and keeps the layout that fits the most. A sketch of the idea behind PVhane.",
      linkText: "",
      live: true,
    },
  ],
  room: {
    artistLine: "Arda Noyan Karasoglu, 2026. WebGL, computed in real time.",
    paragraph:
      "A block of feasible solutions is cut by valid inequalities. Each cut removes a fractional corner and never an integer point. Once the best corner is an integer point the program is solved, and the remaining cuts finish the integer hull: every corner of the stone lands on the lattice.",
  },
} as const;

export const contact = {
  label: "Contact",
  /* the availability line is built from facts in Contact.tsx */
} as const;

export const footer = {
  copyright: "© 2026 Arda Noyan Karasoglu",
  colophon:
    "Set in Marcellus, Instrument Sans and IBM Plex Mono. The pieces are computed in your browser.",
  lastUpdated: "Last updated",
} as const;
