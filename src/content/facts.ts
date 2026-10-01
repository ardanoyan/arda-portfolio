/*
  Facts register (brief section 6.1).

  Every rendered number, title, date and claim comes from here.
  Each entry carries a source and a status:
    "confirmed" renders everywhere.
    "confirm"   renders in development with a [CONFIRM] marker and is
                omitted from production builds until Arda signs it off.
*/

export type FactStatus = "confirmed" | "confirm";

export type Fact = {
  value: string;
  source: string;
  status: FactStatus;
  /* Why this still needs sign-off, or a conflict worth knowing about. */
  note?: string;
  /* For "confirm" facts: strings that, found in a production page, mean the
     fact leaked past the gate (scripts/publish-audit.mjs checks the build). */
  audit?: readonly string[];
};

export const facts = {
  name: {
    value: "Arda Noyan Karasoglu",
    source: "CV 2026",
    status: "confirmed",
  },
  roleLine: {
    value: "Industrial engineer. Optimization and decision science.",
    source: "brief",
    status: "confirmed",
  },
  /*
    Arda chose this address in chat on 1 Oct 2026, which overrides the
    brief's karasoglu@zib.de (the brief defers to his own words).
  */
  email: {
    value: "noyan.karasoglu@ug.bilkent.edu.tr",
    source: "Arda, chat 1 Oct 2026",
    status: "confirmed",
  },
  linkedin: {
    value: "https://www.linkedin.com/in/ardanoyankarasoglu",
    source: "CV 2026",
    status: "confirmed",
  },
  locationLine: {
    value: "Relocating to Berlin",
    source: "CV 2026 header",
    status: "confirmed",
  },
  availability: {
    value: "Available now",
    source: "CV 2026 summary",
    status: "confirmed",
  },
  workAuth: {
    value: "No visa sponsorship required",
    source: "CV 2026",
    status: "confirm",
    audit: ["sponsorship"],
    note: "Public wording needs Arda's sign-off.",
  },

  zibRole: {
    value:
      "Guest Researcher, Interactive Optimization and Learning (IOL) Lab, Zuse Institute Berlin",
    source: "CV 2026",
    status: "confirmed",
  },
  zibDates: {
    value: "Jul 2026 to Oct 2026",
    source: "CV 2026",
    status: "confirmed",
  },
  zibWork: {
    value:
      "Reformulated a TFRT planning model as a min-max robust program, implemented in Julia on Boscia.jl and FrankWolfe.jl; log-sum-exp smoothing of the max terms; proof of schedule-invariance of the min-sum objective (removes a symmetry class); traced the main runtime cost to repeated linear-minimization oracle calls",
    source: "CV 2026",
    status: "confirm",
    audit: ["log-sum-exp", "schedule-invariance", "symmetry class", "oracle call"],
    note: "How much of the unpublished ZIB work may be described in public.",
  },

  tfrtInstance: {
    value: "five organs at risk, five subplans, 35 fractions, head-and-neck",
    source: "old site /research",
    status: "confirm",
    audit: ["35-fraction", "five-organ", "35 fractions", "five organs"],
  },
  tfrtPriceOfRobustness: {
    value: "14.6%",
    source: "old site /research",
    status: "confirm",
    audit: ["14.6"],
  },
  tfrtAdaptiveGain: {
    value: "3.2% from one mid-course re-imaging",
    source: "old site /research",
    status: "confirm",
    audit: ["3.2%", "re-imaging"],
  },
  tfrtAdvisor: {
    value: "Asst. Prof. Ayşenur Karagöz (Bilkent)",
    source: "CV",
    status: "confirmed",
  },

  hayatRecords: {
    value: "11,714 masked customer records",
    source: "HYFGT poster",
    status: "confirm",
    audit: ["11,714", "11714"],
  },
  hayatMape: {
    value:
      "171.2% (rule-based multiplier) to 33.6% (LightGBM), held-out test set",
    source: "HYFGT poster",
    status: "confirm",
    audit: ["171%", "171.2", "33.6", "34%"],
  },
  hayatR2: {
    value: "R² about 0.50 on log-income (LightGBM)",
    source: "CV 2026",
    status: "confirmed",
  },
  hayatTeam: {
    value: "team of six; academic advisor Prof. Savaş Dayanık",
    source: "HYFGT poster, CV",
    status: "confirmed",
  },
  hayatMyPart: {
    value: "[YOUR PART]",
    source: "Arda",
    status: "confirm",
    audit: ["[YOUR PART]"],
    note: "Missing. Two lines on what Arda personally did, mandatory per 6.2.",
  },

  denizDates: {
    value: "Jul 2025 to Sep 2025",
    source: "CV 2026",
    status: "confirmed",
  },
  denizScope: {
    value:
      "50+ branches; daily and monthly KPIs (rates, income, expenses, volumes)",
    source: "CV 2026",
    status: "confirmed",
  },
  denizSaving: {
    value: "about 40% less preparation time",
    source: "CV 2026",
    status: "confirmed",
  },

  pvhane: {
    value:
      "browser tool, address search, roof drawing, TypeScript layout engine (setbacks, obstacles, pitched and flat-rack mounting, limit-angle row pitch, grid-offset search), live kWp, PVGIS 5.3 yield; dealer pilot proposed to Kıvanç Energy",
    source: "CV 2026",
    status: "confirmed",
  },
  kivanc: {
    value:
      "Project Management Intern, Solar Development, Jun to Aug 2024, Adana and Mersin",
    source: "CV 2026",
    status: "confirmed",
  },
  qnb: {
    value: "Finance Intern, QNB Finansbank, Istanbul, 2022",
    source: "CV 2026",
    status: "confirmed",
  },
  education: {
    value:
      "B.Sc. Industrial Engineering, Bilkent University, Sep 2021 to Jun 2026, ABET-accredited, taught in English",
    source: "CV 2026",
    status: "confirmed",
  },
  /*
    Conflict: the brief and the prototype both say German B1, but the CV PDF
    on file and the CV 2026 screenshot both say A2. Held back from production
    until Arda resolves it.
  */
  languages: {
    value: "Turkish native; English C1 (IELTS 7.0); German B1, improving",
    source: "brief and prototype",
    status: "confirm",
    audit: ["German at B1", "German B1", "B1"],
    note: "Brief and prototype say B1; both CVs on file say A2. Needs Arda.",
  },
} satisfies Record<string, Fact>;

export type FactKey = keyof typeof facts;
