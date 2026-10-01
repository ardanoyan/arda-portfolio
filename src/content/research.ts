/*
  Research and academic projects.

  The featured item (IE 490) is sourced from the actual final report,
  "Robust Optimization for Temporally Feathered Radiation Therapy under
  Radiobiological Parameter Uncertainty" (May 2026). Every number below
  is taken from that report. Supervisor name is intentionally omitted
  from public copy pending Arda's confirmation.
*/

export type FeaturedResearch = {
  slug: string;
  course: string;
  year: string;
  grade?: string;
  title: string;
  advisor?: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  stack: string[];
  stats: { value: string; label: string }[];
};

export const featuredResearch: FeaturedResearch = {
  slug: "robust-tfrt",
  course: "IE 490 Introduction to Research",
  year: "2026",
  grade: "A-",
  title:
    "Robust optimization for temporally feathered radiation therapy under radiobiological uncertainty",
  advisor: "Asst. Prof. Ayşenur Karagöz",
  summary:
    "A robust scheduling model for head-and-neck radiation therapy that stays feasible when the biology is only known within an interval.",
  problem:
    "Temporally feathered radiation therapy (TFRT) cycles organ-sparing subplans across 35 daily fractions so each organ at risk gets recovery windows. The schedule depends on radiobiological parameters (the linear-quadratic α and β), but those come from population studies and vary from patient to patient. A plan tuned to nominal values can be wrong for the person in front of you.",
  approach:
    "The model treats each organ's (α, β) as an uncertain point inside a polyhedral set (a box intersected with α/β ratio bounds) and minimizes worst-case cell kill. Two structural results keep it tractable: under one subplan per fraction the quadratic dose term linearizes exactly, and LP duality collapses the robust counterpart into a single MILP of polynomial size. A Bertsimas-Sim budget adds one knob from nominal to fully robust, with windowed and two-stage adaptive variants on top.",
  outcome:
    "On a five-organ, five-subplan, thirty-five-fraction head-and-neck instance solved with Pyomo and Gurobi, the price of robustness was 14.6%. Strong duality was verified against direct vertex enumeration to solver tolerance, and a two-stage adaptive variant recovered 3.2% from a single mid-course re-imaging.",
  stack: ["Python", "Pyomo", "Gurobi", "Robust optimization", "MILP"],
  stats: [
    { value: "14.6%", label: "price of robustness" },
    { value: "35", label: "fractions scheduled" },
    { value: "5", label: "organs at risk" },
    { value: "3.2%", label: "gain from two-stage adaptive" },
  ],
};

export type ResearchItem = {
  course: string;
  title: string;
  description: string;
  tags: string[];
  /* Set when the item carries an open verify-before-publish flag */
  flag?: string;
};

export const researchItems: ResearchItem[] = [
  {
    course: "IE 477 / 478 Senior Capstone",
    title: "Customer income prediction for Hayat Finans",
    description:
      "An end-to-end income prediction pipeline for a digital participation bank, built to replace the bank's rule-based estimation. Benchmarked LASSO, Elastic Net, Random Forest, XGBoost, and LightGBM in R (tidymodels) on masked customer records enriched with credit bureau (KKB) history and province-level data, validated by cross-validation on RMSE and MAE, with features engineered from EDA including a quadratic age term and an education-by-age interaction. Shipped as reproducible Quarto reports so the bank could rerun and audit the pipeline. Advisor: Prof. Savaş Dayanık.",
    tags: ["R", "tidymodels", "XGBoost", "R Shiny"],
  },
  {
    course: "IE 468 Pricing and Revenue Optimization",
    title: "Dynamic pricing case study",
    description:
      "A dynamic pricing analysis of an n11.com wafer bar product, written up as a LaTeX report.",
    tags: ["Pricing", "LaTeX"],
  },
  {
    course: "IE 324 Simulation",
    title: "FRESCO distribution center simulation",
    description:
      "A discrete-event simulation of the FRESCO distribution center, modeled and analyzed in Arena 14.5.",
    tags: ["Arena", "Discrete-event simulation"],
  },
  {
    course: "IE 376 Production Planning",
    title: "Production planning and control project",
    description: "Production planning and control coursework project.",
    tags: ["Production planning"],
    flag: "One-line description to be sharpened with Arda.",
  },
];
