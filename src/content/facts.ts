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
    audit: ["log-sum-exp", "schedule-invariance", "symmetry class", "oracle call", "min-max robust program"],
    note: "How much of the unpublished ZIB work may be described in public.",
  },

  /* The three TFRT numbers match Arda's IE 490 final report (May 2026):
     instance in 7.1, PoR 14.59% in 7.2 and Table 5, two-stage 3.17%
     (43.89 against 45.32) in 7.8. They wait only for his sign-off. */
  tfrtInstance: {
    value: "five organs at risk, five subplans, 35 fractions, head-and-neck",
    source: "old site /research; IE 490 final report, section 7.1",
    status: "confirm",
    audit: ["35-fraction", "five-organ", "35 fractions", "five organs", "35 daily"],
  },
  tfrtPriceOfRobustness: {
    value: "14.6%",
    source: "old site /research; IE 490 final report, 7.2 (14.59%)",
    status: "confirm",
    audit: ["14.6"],
  },
  tfrtAdaptiveGain: {
    value: "3.2% from one mid-course re-imaging",
    source: "old site /research; IE 490 final report, 7.8 (3.17%)",
    status: "confirm",
    audit: ["3.2%", "re-imaging"],
  },
  /* Drafted from the report's title page (sole author, advisor named) and
     its contribution list; the wording is Arda's to approve. */
  tfrtMyPart: {
    value:
      "IE 490 was my individual research project: I built the robust formulation, implemented it in Pyomo, ran the experiments with Gurobi and wrote the report.",
    source: "IE 490 final report (title page, contributions), drafted",
    status: "confirm",
    audit: ["individual research project"],
    note: "Drafted from the report; needs Arda's wording and sign-off.",
  },
  tfrtAdvisor: {
    value: "Asst. Prof. Ayşenur Karagöz (Bilkent)",
    source: "CV",
    status: "confirmed",
  },

  /* The brief cites the HYFGT poster, but the poster does not print 11,714:
     it shows 19,963 customers scored in the April 2026 batch test ("19K+
     Kayıt"). The HYFGT booklet does not give it either. The number comes from
     the approved prototype copy; Arda should check the modelling-set size
     before confirming. */
  hayatRecords: {
    value: "11,714 masked customer records",
    source: "approved prototype copy (design/src/body.html); not on the HYFGT poster",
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
  /* The HYFGT poster prints R² 0.64 (0.08 to 0.64); both CVs say about
     0.50 on log-income; the booklet gives only RMSE on log-income
     (LightGBM 0.3118, LASSO 0.3336). Kept at the CV figure; raised with Arda. */
  hayatR2: {
    value: "R² about 0.50 on log-income (LightGBM)",
    source: "CV 2026; ArdaNoyan_CV_2026",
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
    /* plus the CV page's Hayat bullets, which wait on this fact */
    audit: [
      "[YOUR PART]",
      "end-to-end income prediction pipeline",
      "Engineered features from EDA",
      "built an income prediction pipeline",
    ],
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
      "browser tool, address search, roof drawing, TypeScript layout engine (setbacks, obstacles, pitched and flat-rack mounting, limit-angle row pitch, grid-offset search), live kWp, PVGIS 5.3 yield; dealer pilot proposal prepared for Kıvanç Energy, Oct 2026",
    /* the latest CV says "proposal prepared", where CV 2026 said "proposed" */
    source: "ArdaNoyan_CV_2026",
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
  /* Was held back while the CVs on file said A2; Arda's latest CV, sent in
     chat on 1 Oct 2026, says B1 as the brief does. */
  languages: {
    value: "Turkish native; English C1 (IELTS 7.0); German B1, improving",
    source: "ArdaNoyan_CV_2026 (Arda, chat 1 Oct 2026)",
    status: "confirmed",
  },
} satisfies Record<string, Fact>;

export type FactKey = keyof typeof facts;
