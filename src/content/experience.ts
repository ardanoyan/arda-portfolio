/*
  Experience timeline, sourced from Arda's CV (Karasoglu_Arda_CV_2026).
  Reverse chronological by start date. No phone number, no GPA, per the brief.
*/

export type Experience = {
  role: string;
  org: string;
  dept?: string;
  period: string;
  location: string;
  points: string[];
  kind: "research" | "work" | "freelance";
};

export const experience: Experience[] = [
  {
    role: "Guest Researcher, Interactive Optimization and Learning (IOL) Lab",
    org: "Zuse Institute Berlin",
    period: "Jul 2026 - Present",
    location: "Berlin, DE",
    kind: "research",
    points: [
      "Reformulated a temporally feathered radiation therapy planning model as a min-max robust program and built the full solver in Julia on the Boscia.jl and FrankWolfe.jl frameworks.",
      "Made an intractable formulation solvable with a log-sum-exp smoothing of the non-smooth max terms for Boscia's convex branch-and-bound, and proved schedule-invariance of the min-sum objective to cut a symmetry class.",
      "Profiled the solver and traced the runtime bottleneck to repeated linear-minimization oracle calls, redirecting the team's effort to the oracle interface.",
    ],
  },
  {
    role: "Freelance web developer and designer",
    org: "Independent",
    period: "2025 - present",
    location: "Remote",
    kind: "freelance",
    points: [
      "Premium websites and product concepts for restaurants, brands, and founders, built end to end.",
      "Selected projects listed under Work.",
    ],
  },
  {
    role: "Data Analyst and Finance Reporting Intern",
    org: "DenizBank",
    dept: "Branch Financial Performance and Reporting",
    period: "Jul 2025 - Sep 2025",
    location: "Istanbul, TR",
    kind: "work",
    points: [
      "Wrote SQL against the branch performance warehouse for daily and monthly reporting on interest rates, income and expense breakdowns, and volume KPIs across 50+ branches.",
      "Automated the recurring Excel reporting workflow, cutting preparation time by roughly 40% and removing manual copy-paste steps that were a regular source of error.",
      "Built Power BI views so branch managers could read performance trends without waiting on the analytics team.",
    ],
  },
  {
    role: "Project Management Intern, Solar Development",
    org: "Kıvanç Energy",
    period: "Jun 2024 - Aug 2024",
    location: "Adana and Mersin, TR",
    kind: "work",
    points: [
      "Produced utility-scale solar plant layouts in SketchUp and PVCase, validated expected yield with PVsyst simulations, and tracked production orders and delivery reports in SAP and Logo Tiger 3 Enterprise.",
    ],
  },
  {
    role: "Finance Intern",
    org: "QNB Finansbank",
    period: "2022",
    location: "Istanbul, TR",
    kind: "work",
    points: [
      "Financial analysis, reporting, and account management in Excel. Earlier the same year, an internship at Kıvanç Textile in Adana.",
    ],
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Optimization",
    items: [
      "Gurobi",
      "Pyomo",
      "Boscia.jl",
      "FrankWolfe.jl",
      "Mixed-integer programming",
      "Robust optimization",
    ],
  },
  {
    group: "Programming and data",
    items: ["SQL", "Python", "R", "Julia", "Bash", "Git", "LaTeX"],
  },
  {
    group: "Machine learning and BI",
    items: [
      "LASSO, Elastic Net",
      "Random Forest",
      "XGBoost, LightGBM",
      "Power BI",
      "Quarto",
      "Advanced Excel",
    ],
  },
  {
    group: "Web and product",
    items: [
      "Next.js (App Router)",
      "React",
      "Tailwind CSS",
      "Motion",
      "Sanity",
      "Vercel",
    ],
  },
  {
    group: "Design",
    items: ["Visual identity", "Art direction", "Motion design", "UI design"],
  },
];

export const languages: { name: string; level: string }[] = [
  { name: "Turkish", level: "Native" },
  { name: "English", level: "C1, IELTS Academic 7.0" },
  { name: "German", level: "A2, actively improving" },
];

/* Work authorization, the first thing a German employer checks */
export const workAuthorization =
  "EU Blue Card eligible (§18g AufenthG, career starter). Based in Berlin, open to an immediate start.";

export const certifications: string[] = [
  "Fundamentals of Quantitative Modeling (Wharton, University of Pennsylvania)",
  "Introduction to Data Analytics (IBM)",
  "Corporate Sustainability (Bocconi)",
  "The Product Owner Profession (SkillUp EdTech)",
];

export const education: { degree: string; school: string; period: string; note?: string }[] = [
  {
    degree: "B.Sc. Industrial Engineering",
    school: "Bilkent University",
    period: "2021 - 2026",
    note: "ABET-accredited programme, Ankara. Graduated June 2026 with honour standing in the final year.",
  },
  {
    degree: "Adana Science High School",
    school: "Adana, Turkey",
    period: "",
  },
];
