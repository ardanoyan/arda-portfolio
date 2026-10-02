import type { FactKey } from "@/content/facts";

/*
  The CV page (brief 7.8): Arda's current one-page CV, same sections and
  wording, without the phone number and without the GPA (brief 11).

  Source for every line: ArdaNoyan_CV_2026.pdf, which Arda sent in chat on
  1 Oct 2026 as his latest CV. The PDF is ASCII only; other people's and
  places' names keep their Turkish spelling here, Arda's own stays ASCII.

  Lines that rest on a fact awaiting sign-off name it, and the gate hides
  them in production:
  - the ZIB bullets (zibWork: how much unpublished work to describe),
  - work authorisation (workAuth: public wording),
  - the Hayat Finans bullets (hayatMyPart): the project is a team of six,
    and "Built" and "Engineered" would credit all of it to Arda until he
    says which part was his (brief 1.2).
*/

export const cvSource = "ArdaNoyan_CV_2026.pdf (Arda, chat 1 Oct 2026)";

export type CvLine = { text: string; facts?: readonly FactKey[] };

export type CvEntry = {
  title: string;
  /* a case page for this entry, if there is one */
  href?: string;
  org: string;
  dates: string;
  note?: CvLine;
  bullets: CvLine[];
  tools?: string;
};

export type Cv = {
  headline: string;
  location: string;
  summary: CvLine[];
  experience: CvEntry[];
  earlier: string;
  projects: CvEntry[];
  education: {
    title: string;
    org: string;
    dates: string;
    lines: string[];
    research: { label: string; text: string; href: string };
    certifications: { label: string; text: string };
  };
  skills: (CvLine & { label: string })[];
};

export const cv: Cv = {
  headline: "Data & Optimization Analyst",
  location: "Relocating to Berlin",

  summary: [
    {
      text: "Industrial engineer (B.Sc., ABET-accredited) with mixed-integer optimization research at the Zuse Institute Berlin and banking analytics experience: SQL reporting across 50+ branches at DenizBank and a machine-learning income prediction pipeline for a digital bank.",
    },
    { text: "Also builds web software end to end: PVhane, a solar design prototype, and a live client website." },
    { text: "Available immediately." },
    { text: "No visa sponsorship required.", facts: ["workAuth"] },
  ],

  experience: [
    {
      title: "Guest Researcher, Interactive Optimization and Learning (IOL) Lab",
      href: "/work/robust-radiotherapy-scheduling",
      org: "Zuse Institute Berlin, Berlin, Germany",
      dates: "Jul 2026 to Oct 2026",
      bullets: [
        {
          text: "Reformulated a temporally feathered radiation therapy (TFRT) planning model as a min-max robust program and implemented the solver pipeline in Julia on top of Boscia.jl and FrankWolfe.jl.",
          facts: ["zibWork"],
        },
        {
          text: "Made the formulation tractable for Boscia's convex branch-and-bound by smoothing the non-smooth max terms with log-sum-exp, and proved schedule-invariance of the min-sum objective to remove a symmetry class.",
          facts: ["zibWork"],
        },
        {
          text: "Traced the solver's main runtime cost to repeated linear-minimization oracle calls and refocused the team on the oracle interface.",
          facts: ["zibWork"],
        },
      ],
      tools: "Julia, Boscia.jl, FrankWolfe.jl, Gurobi, Git/GitLab, Linux (HPC cluster)",
    },
    {
      title: "Data Analyst & Finance Reporting Intern",
      href: "/work/branch-reporting-sql",
      org: "DenizBank, Branch Financial Performance & Reporting, Istanbul, Turkey",
      dates: "Jul 2025 to Sep 2025",
      bullets: [
        {
          text: "Wrote SQL against the branch warehouse for daily and monthly KPIs (rates, income, expenses, volumes) across 50+ branches.",
        },
        {
          text: "Automated the recurring Excel reporting, cutting preparation time by roughly 40% and removing error-prone manual steps.",
        },
        {
          text: "Built Power BI views so branch managers could follow performance trends without waiting on the analytics team.",
        },
      ],
      tools: "SQL, Power BI, Advanced Excel, financial KPI reporting",
    },
    {
      title: "Project Management Intern, Solar Development",
      org: "Kıvanç Energy, Adana & Mersin, Turkey",
      dates: "Jun 2024 to Aug 2024",
      bullets: [
        {
          text: "Designed utility-scale solar layouts in SketchUp and PVCase, checked yield in PVsyst, and tracked orders and deliveries in SAP.",
        },
      ],
    },
  ],

  earlier:
    "Finance Intern, QNB Finansbank, Istanbul (2022); Intern, Kıvanç Textile, Adana (2022). Financial analysis and reporting in Excel.",

  projects: [
    {
      title: "PVhane: Rooftop Solar Design Web App (independent product)",
      href: "/work/pvhane",
      org: "Working prototype that grew out of the Kıvanç Energy internship; dealer pilot proposal prepared for the company, Oct 2026",
      dates: "Sep 2026 to present",
      bullets: [
        {
          text: "Built a browser tool that takes a PV dealer from an address search on satellite imagery to drawn roofs, an automatic module layout with live kWp totals and a PVGIS 5.3 annual yield estimate.",
        },
        {
          text: "Developed the TypeScript layout engine: packs modules into arbitrary roof polygons around setbacks and obstacles, models pitched and flat-rack mounting (row pitch from the limit-angle rule), and searches grid offsets for the best fit.",
        },
      ],
      tools: "TypeScript, Next.js, React, MapLibre GL, Terra Draw, proj4, zod, Vitest, Playwright",
    },
    {
      title: "Income Prediction for a Digital Participation Bank (Senior Design, industry-sponsored)",
      href: "/work/income-prediction-digital-bank",
      /* "team of six" from the facts register (hayatTeam), as brief 1.2 asks of team work */
      org: "Hayat Finans, Ankara, Turkey. Team of six (advisor Prof. Savaş Dayanık)",
      dates: "Sep 2025 to Jun 2026",
      bullets: [
        {
          text: "Built an end-to-end income prediction pipeline in R (tidymodels) to replace the bank's rule-based estimation, using masked customer records enriched with Credit Bureau (KKB) history and province-level data, delivered as auditable Quarto reports.",
          facts: ["hayatMyPart"],
        },
        {
          text: "Engineered features from EDA (quadratic age term, education-by-age interaction) and benchmarked LASSO, Elastic Net, Random Forest, XGBoost and LightGBM under cross-validation; LightGBM performed best (R² ≈ 0.50 on log-income).",
          facts: ["hayatMyPart"],
        },
      ],
      tools: "R (tidymodels, glmnet, xgboost, lightgbm), Quarto, Git",
    },
    {
      title: "Brand Website for Puma Design Studio (freelance client project)",
      org: "Client: Istanbul interiors and furniture studio; live at pumadesignstudio.com",
      dates: "Sep 2026 to present",
      bullets: [
        {
          text: "Designed and built the site in Next.js, TypeScript and Tailwind CSS, and launched it on Vercel in about a week.",
        },
      ],
    },
  ],

  education: {
    title: "B.Sc. Industrial Engineering, Bilkent University",
    org: "Ankara, Turkey",
    dates: "Sep 2021 to Jun 2026",
    /* the CV's CGPA line is left out (brief 11) */
    lines: [
      "ABET-accredited, 100% English-medium programme; admission through the nationwide university entrance exam (ÖSYM).",
    ],
    research: {
      label: "Research (IE 490):",
      text: "Robust radiotherapy planning, MINLP by outer approximation in Gurobi and Pyomo (advisor Asst. Prof. Ayşenur Karagöz).",
      href: "/work/robust-radiotherapy-scheduling",
    },
    certifications: {
      label: "Certifications:",
      text: "Fundamentals of Quantitative Modeling (Wharton), Introduction to Data Analytics (IBM).",
    },
  },

  skills: [
    { label: "Programming & Data", text: "SQL, dbt, Python, R, Julia, TypeScript (Next.js, React), Bash, Git/GitLab, LaTeX" },
    {
      label: "Optimization",
      text: "Gurobi, Pyomo, Boscia.jl, FrankWolfe.jl; mixed-integer, nonlinear and robust programming",
    },
    {
      label: "Machine Learning & BI",
      text: "LASSO, Elastic Net, Random Forest, XGBoost, LightGBM; Power BI, Advanced Excel, Quarto, SAP, Jira",
    },
    { label: "Languages", text: "Turkish (native), English (C1, IELTS 7.0), German (B1, improving steadily)" },
    {
      label: "Work Authorization",
      text: "No visa sponsorship required (right to work under EU free movement rules, FreizügG/EU)",
      facts: ["workAuth"],
    },
  ],
};
