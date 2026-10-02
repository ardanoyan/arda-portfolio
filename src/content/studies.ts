/*
  Studies (brief sections 6.3 and 7.3a): small reproductions of published
  ZIB work that Arda builds himself, on toy data, in separate repos. The
  build briefs are in studies/STUDIES.md.

  Copy ported verbatim from the prototype. In `credit`, *asterisks* mark the
  original work's title, set in italics. Only "done" studies render in
  production; lib/studies.ts fails the build if a done study is missing its
  credit check, original-work link, what-I-built, result, figure or repo.
  Keep the prototype's order: within a group, lib/studies.ts only moves
  studies whose figure runs over time into the wide slots.
*/

import type { SketchName } from "@/components/studies/sketches";

export const STUDY_GROUPS = {
  solver: "Inside the solver",
  transport: "Transport",
  science: "Learning, health and science",
} as const;
export type StudyGroup = keyof typeof STUDY_GROUPS;

export type StudyStatus = "planned" | "in-progress" | "done";

export type StudyFigure = {
  /* the real result from the study's repo, exported for the plate (STUDIES.md rule 8):
     SVG, transparent, stone data, sanguine highlight, dust labels; 4:3 */
  src: string;
  /* a 2.7:1 version when the figure runs over time; it earns a wide slot */
  panorama?: string;
  alt: string;
};

export type Study = {
  /* the build brief's number in studies/STUDIES.md, shown on the plate */
  code: string;
  slug: string;
  group: StudyGroup;
  /* Arda's own descriptive title, never the paper's */
  title: string;
  credit: string;
  /* title, authors and year checked against the published work (STUDIES.md rule 1) */
  creditChecked: boolean;
  /* what the study will do: shown instead of whatIBuilt until it is done, so a
     planned study never claims work that has not happened */
  plan: string;
  tags: string;
  /* the generative sketch of the problem (never a result) */
  sketch: SketchName;
  status: StudyStatus;
  originalUrl?: string;
  /* two lines, from the repo's README */
  whatIBuilt?: string;
  /* one line, with the instance size */
  result?: string;
  figure?: StudyFigure;
  repoUrl?: string;
};

export const studiesIntro =
  "Small reproductions of published optimization work from the Zuse Institute Berlin, rebuilt from scratch on toy instances to learn the method. Each study credits the original authors and says exactly what I built.";

export const studies: Study[] = [
  {
    code: "S10",
    slug: "trusting-an-ab-benchmark",
    group: "solver",
    title: "Can you trust an A/B benchmark?",
    credit:
      "After *Deterministic Benchmarking in Shared Environments* by Ghannam, Kamp, Mexi, Pfetsch and Pokutta (ZIB, TU Berlin, TU Darmstadt).",
    creditChecked: false,
    plan: "Run two solver settings again and again on a loaded machine and count how often wall time flips the verdict. Then measure work instead of time, with instruction counts and a small loop and call counter, and show the verdict stops flipping.",
    tags: "Experiment design · benchmarking",
    sketch: "abtest",
    status: "planned",
  },
  {
    code: "S6",
    slug: "bandits-inside-a-mip-solver",
    group: "solver",
    title: "Choosing heuristics with bandits inside a MIP solver",
    credit:
      "After *Adaptive Algorithmic Behavior for Solving MIP* by Hendel, Miltenberger and Witzig (ZIB, Forschungscampus MODAL).",
    creditChecked: false,
    plan: "An adaptive large neighbourhood search on an open MIP solver that picks between repair heuristics with ε-greedy, UCB and Exp3, and measures how fast each strategy finds good solutions.",
    tags: "Bandits · LNS · SCIP",
    sketch: "bandit",
    status: "planned",
  },
  {
    code: "S8",
    slug: "steiner-trees-by-branch-and-cut",
    group: "solver",
    title: "Steiner trees by branch-and-cut",
    credit:
      "After *SCIP-Jack: Advances in Solving Steiner Tree Problems and Variants* by Koch, Gamrath, Maher, Rehfeldt and Shinano (ZIB, MODAL).",
    creditChecked: false,
    plan: "The directed cut formulation with max-flow separation, a few classic reduction tests and the prize-collecting variant, on small public SteinLib instances.",
    tags: "Branch-and-cut · reductions",
    sketch: "steiner",
    status: "planned",
  },
  {
    code: "S7",
    slug: "what-conflict-analysis-buys",
    group: "solver",
    title: "What conflict analysis buys a MIP solver",
    credit: "After the conflict analysis work of Witzig, Berthold and Heinz (ZIB, with FICO).",
    creditChecked: false,
    plan: "Switch conflict analysis on and off in SCIP over a small benchmark set and compare nodes and time with shifted geometric means. Then a toy branch-and-bound that learns from infeasible nodes.",
    tags: "Benchmarking · branch-and-bound",
    sketch: "conflict",
    status: "planned",
  },
  {
    code: "S11",
    slug: "feasibility-pump-and-tabu-search",
    group: "solver",
    title: "A feasibility pump and a tabu search, CPU and GPU",
    credit:
      "After *CHAP: A Hybrid GPU-CPU MIP Heuristic* by Mexi, Berthold, Gleixner, Koch, Pokutta and colleagues (ZIB, with FICO).",
    creditChecked: false,
    plan: "Two primal heuristics for binary programs that share one solution pool: a feasibility pump on the CPU and a flip-based tabu search whose move scores are computed in parallel on a GPU.",
    tags: "Heuristics · GPU · PyTorch",
    sketch: "pump",
    status: "planned",
  },
  {
    code: "S1",
    slug: "timetabling-a-single-track-line",
    group: "transport",
    title: "Timetabling a single-track line",
    credit:
      "After *Digitale Schiene: Microscopic Timetable Optimization* by Borndörfer, Klug, Lindner and Reuther (ZIB, with DB Netz).",
    creditChecked: false,
    plan: "A MIP that schedules about ten trains on one track, with headways and crossings only at stations, drawn as a time-distance diagram. Then the same line under fixed block and moving block, to compare capacity.",
    tags: "MIP · big-M ordering · HiGHS",
    sketch: "timetable",
    status: "planned",
  },
  {
    code: "S2",
    slug: "crew-pairings-by-column-generation",
    group: "transport",
    title: "Crew pairings by column generation",
    credit: "After the airline crew scheduling work of Borndörfer and colleagues (ZIB, the CS-OPT pairing optimizer).",
    creditChecked: false,
    plan: "Generate legal pairings for a small flight schedule and solve the set-partitioning model. Then scale it with column generation and a resource-constrained shortest-path pricer.",
    tags: "Set partitioning · column generation",
    sketch: "crew",
    status: "planned",
  },
  {
    code: "S3",
    slug: "flight-paths-through-a-wind-field",
    group: "transport",
    title: "Flight paths through a wind field",
    credit:
      "After *Recent Advances in Flight Trajectory Optimization* by Blanco, Borndörfer, Maristany and Schienle (ZIB, with Lufthansa Systems).",
    creditChecked: false,
    plan: "Minimum-time and minimum-fuel paths on a grid with a synthetic wind field, using A* and a bi-objective label-setting search that returns the Pareto front.",
    tags: "A* · label setting · Pareto",
    sketch: "wind",
    status: "planned",
  },
  {
    code: "S12",
    slug: "air-cargo-pallets-on-time",
    group: "transport",
    title: "Building air cargo pallets on time",
    credit:
      "After *Flight Planning & Air Cargo Management* by Blanco, Borndörfer, Maristany de las Casas, Schienle, Weiser and colleagues (ZIB, with Lufthansa Systems).",
    creditChecked: false,
    plan: "Schedule the build-up of cargo pallets for outbound flights with limited workstations, batching pallets of the same flight, with a MIP and then a logic-based Benders decomposition.",
    tags: "Scheduling · Benders",
    sketch: "cargo",
    status: "planned",
  },
  {
    code: "S4",
    slug: "pruning-a-small-language-model",
    group: "science",
    title: "Pruning a small language model, then repairing it locally",
    credit:
      "After *A Free Lunch in LLM Compression: Revisiting Retraining after Pruning* by Wagner, Roux, Zimmer and Pokutta (ZIB IOL Lab, 2025).",
    creditChecked: false,
    plan: "Magnitude-prune a small open model to 50% sparsity, reconstruct each block to match the dense model's activations, and compare perplexity before and after.",
    tags: "PyTorch · pruning · least squares",
    sketch: "pruning",
    status: "planned",
  },
  {
    code: "S5",
    slug: "operating-room-days",
    group: "science",
    title: "Operating-room days under uncertain durations",
    credit:
      "After *IBOSS: Information-Based Optimization of Surgery Schedules* by Bieker, Borndörfer, Conrad, Dellnitz, Rams, Sagnol and Tesch (ZIB, with Charité and partners).",
    creditChecked: false,
    plan: "Assign surgeries with random durations to rooms and days with a sample-average MIP, and compare overtime and idle time against a simple rule in simulation.",
    tags: "Stochastic MIP · simulation",
    sketch: "surgery",
    status: "planned",
  },
  {
    code: "S9",
    slug: "cycles-in-a-markov-chain",
    group: "science",
    title: "Finding cycles in a non-reversible Markov chain",
    credit:
      "After *Mixed-Integer Programming for Cycle Detection in Nonreversible Markov Processes* by Beckenbach, Fackeldey, Grever, Eifler, Witzig, Gleixner and Weber (ZIB, with FU Berlin).",
    creditChecked: false,
    plan: "Group the states of a synthetic chain with a circulating flow into a cycle of clusters that carries the most net flow, linearise the quadratic terms, and compare with a spectral clustering baseline.",
    tags: "MINLP · linearisation · clustering",
    sketch: "markov",
    status: "planned",
  },
];
