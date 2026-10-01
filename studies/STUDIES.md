# Studies: build briefs

Twelve small reproductions of published work from the Zuse Institute Berlin. Each one is a real piece of work Arda
builds himself (with Claude Code), on toy instances, to learn the method. None of them is presented as the
original authors' project or as Arda's research. A study appears on the portfolio only when it is finished.

## Rules for every study

1. **Credit first.** The README opens with: "A small reproduction of <title> by <authors> (<institution>, <year>).
   This is my own reimplementation on toy data for learning; it is not affiliated with or endorsed by the authors."
   Verify the exact title, author list and year from the published paper or report before publishing, and link it.
2. **Own code.** Write the model from scratch. If you read or run the authors' public code, say so in the README
   and respect its licence. Do not copy figures, text or data from their posters or papers.
3. **Toy data only.** Generate synthetic instances with a fixed seed (`data/generate.py`). No proprietary data.
4. **Honest results.** Report what your toy instance shows, with the instance size. Never compare your numbers to
   the paper's as if they were the same experiment.
5. **Repo layout.** `README.md`, `src/`, `data/generate.py`, `scripts/run.py`, `figures/`, `results.json`,
   `tests/` (feasibility checks), `pyproject.toml` with pinned versions. Python 3.12. Solver: HiGHS (`highspy`)
   by default so anyone can run it; Gurobi optional behind a flag.
6. **Done means:** `scripts/run.py` reproduces every figure and number from a clean checkout in under 10 minutes on
   a laptop, the tests pass, and the README has a "What I built" section of three to five lines.
7. **Portfolio entry when done:** title, credit line, "What I built" (two lines), one figure from `figures/`, one
   result line with the instance size, links to the repo and to the original work. Set `status: "done"` in
   `content/studies.ts`; the site hides any study that is not done.
8. **Plate figure.** On the wall each finished study is a small night plate that shows its real result, so export
   one figure a second time for it: SVG, transparent background, stone `#e8e6e1` for the data, sanguine `#d46e54`
   for the one thing to look at, dust `#a19f9a` for labels, IBM Plex Mono at 10 to 11px, readable at 400px wide.
   Make a 4:3 version, and a 2.7:1 panorama when the figure runs over time (train graphs, Gantt charts, primal gap
   curves), since those take the wide slots. The animated sketch in the prototype only illustrates the problem; it
   is never the result.

Twelve is a menu, not a plan. Build three or four and finish them properly; only finished studies appear on the site.

| If you are aiming at | Build first |
|---|---|
| Decision science and data roles (Vinted, Zalando, QuantCo) | S6 bandits, S10 A/B benchmarking, then S1 or S2 |
| OR and planning roles (DB, airlines, logistics, consultancies) | S1 rail, S2 crew, S12 air cargo or S8 Steiner |
| Solver companies (Gurobi, FICO Xpress) | S6 bandits, S7 conflict analysis, S11 GPU heuristics |

If you only build three: **S6, S10, S1.** S6 and S10 are both about running fair experiments (bandits, and whether
an A/B comparison can be trusted), which is the core of decision science; S1 is a classic, visual OR model.

| # | Study | Theme |
|---|---|---|
| S1 | Timetabling a single-track line | Transport |
| S2 | Crew pairings by column generation | Transport |
| S3 | Flight paths through a wind field | Transport |
| S4 | Pruning a small language model, then repairing it locally | Learning |
| S5 | Operating-room days under uncertain durations | Health |
| S6 | Choosing heuristics with bandits inside a MIP solver | Inside the solver |
| S7 | What conflict analysis buys a MIP solver | Inside the solver |
| S8 | Steiner trees by branch-and-cut | Inside the solver |
| S9 | Finding cycles in a non-reversible Markov chain | Science |
| S10 | Can you trust an A/B benchmark? | Inside the solver |
| S11 | A feasibility pump and a tabu search, CPU and GPU | Inside the solver |
| S12 | Building air cargo pallets on time | Transport |

---

## S1. Timetabling a single-track line

**After:** *Digitale Schiene: Microscopic Timetable Optimization*, R. Borndörfer, T. Klug, N. Lindner, M. Reuther
(ZIB; cooperation Digitale Schiene Deutschland, funded by DB Netz AG). Original: [LINK: find the published report or paper].

**Goal.** Schedule trains on a single-track line so that safety headways hold and trains only meet or overtake at
stations with a siding, with the least total delay against requested times.

**Toy instance.** 6 stations, 5 single-track segments, 10 trains in both directions, requested departure times,
running times per segment, minimum dwell times, headway H. Seeded generator.

**Model.** Continuous arrival and departure times per train and station. For every pair of trains that share a
segment, a binary ordering variable with big-M disjunctive constraints (opposite directions: one must clear the
segment before the other enters; same direction: headway H). Objective: total delay. Then a second formulation in
the alternative-graph style (Mascis and Pacciarelli) and a check that both give the same optimum.

**Stretch.** Fixed block versus moving block: model block sections explicitly, then replace them with a
speed-dependent braking distance, and measure how many extra trains fit in a fixed time window.

**Figures.** The time-distance diagram (train graph) of the requested and the optimal timetable; a delay table;
solve time against number of trains (10, 15, 20).

---

## S2. Crew pairings by column generation

**After:** the airline crew scheduling work of R. Borndörfer and colleagues at ZIB (the CS-OPT pairing optimizer).
Original: [LINK: choose one published paper on this work and cite it exactly].

**Goal.** Cover every flight leg exactly once with pairings (duty sequences that start and end at a crew base) at
minimum cost.

**Toy instance.** 2 bases, 60 to 120 legs over 3 days, minimum connection time, maximum duty length, maximum legs
per duty, overnight rest rules, a cost per pairing (duty time plus overnight penalty). Seeded generator.

**Method.** Step 1: enumerate all legal pairings (small instance) and solve the set-partitioning model exactly.
Step 2: column generation: restricted master LP, duals, pricing as a resource-constrained shortest path on the
connection network (labels for duty time and legs), then branch or a price-and-branch heuristic for integrality.
Compare with step 1 on the small instance.

**Figures.** Pairings as a Gantt chart per base; LP bound and best integer value per column-generation iteration;
columns generated against total enumerable pairings.

---

## S3. Flight paths through a wind field

**After:** *Recent Advances in Flight Trajectory Optimization*, M. Blanco, R. Borndörfer, P. Maristany,
A. Schienle (ZIB, funded by Lufthansa Systems), and the multiobjective shortest path part of *Flight Planning &
Air Cargo Management* (see S12). Original: [LINK: the published papers behind the project].

**Goal.** Find minimum-time and minimum-fuel routes between two airports when the wind changes the ground speed.

**Toy instance.** A 2D grid or a random airway graph over a map rectangle, a smooth synthetic wind field
(sum of a few vortices plus a jet stream band), constant true airspeed, a simple fuel model.

**Method.** Dijkstra and A* with wind-dependent edge costs; a denser "free flight" graph with simple pruning of
nodes and arcs using lower and upper bounds; a bi-objective label-setting search (time, fuel) that returns the
Pareto front.

**Figures.** Map with the wind field, the shortest-distance route and the wind-optimal route; the Pareto front;
runtime with and without pruning.

---

## S4. Pruning a small language model, then repairing it locally

**After:** M. Wagner, C. Roux, M. Zimmer, S. Pokutta, *A Free Lunch in LLM Compression: Revisiting Retraining after
Pruning*, arXiv:2510.14444 (2025), ZIB IOL Lab. Authors' code: github.com/ZIB-IOL/Free-Lunch-in-LLM-Compression.
Related: M. Zimmer, M. Andoni, C. Spiegel, S. Pokutta, *PERP: Rethinking the Prune-Retrain Paradigm in the Era of
LLMs*, arXiv:2312.15230 (2023).

**Goal.** Show, at small scale, how much local reconstruction recovers after pruning.

**Setup.** A small open model that fits a free GPU (for example GPT-2 small or a sub-1B open model), WikiText-2
for perplexity, a few hundred calibration sequences.

**Method.** Magnitude pruning to 50% unstructured sparsity. Local reconstruction: for each block, minimise the
squared difference between the pruned and dense block outputs on calibration activations, updating only the
remaining weights, block by block. Compare dense, pruned, and pruned plus reconstruction; vary the number of
calibration samples and the reconstruction granularity (per matrix against per block).

**Honesty note.** If you start from the authors' code, say so in the README, keep their licence, and describe
exactly what you changed or added. Do not claim their results; report yours with model name and sparsity.

**Figures.** Perplexity table; perplexity against number of calibration samples; per-matrix against per-block.

---

## S5. Operating-room days under uncertain durations

**After:** *IBOSS: Information-Based Optimization of Surgery Schedules*, K. Bieker, R. Borndörfer, T. Conrad,
M. Dellnitz, M. Rams, G. Sagnol, A. Tesch (ZIB with Freie Universität Berlin, Universität Paderborn, Charité and
VOPM, funded by the BMBF; author list read from a photo of the poster, verify it). Original: [LINK].

**Goal.** Assign surgeries to operating rooms and days so that overtime and idle time stay low when durations are
random.

**Toy instance.** 3 rooms, 5 days, 40 surgeries with lognormal durations by type, room hours, a priority or
deadline per surgery.

**Method.** Sample average approximation: a two-stage MIP over K duration scenarios (assignment first, overtime and
idle as recourse). Compare against a deterministic plan with mean durations and against a simple rule (longest
first), then evaluate all three on fresh simulated days.

**Figures.** Room-day Gantt for each plan; overtime and idle-time distributions from simulation.

---

## S6. Choosing heuristics with bandits inside a MIP solver

**After:** G. Hendel, M. Miltenberger, J. Witzig, *Adaptive Algorithmic Behavior for Solving Mixed Integer Programs
Using Bandit Algorithms* (OR 2018 proceedings), and G. Hendel, *Adaptive Large Neighborhood Search for Mixed Integer
Programming* (ZIB report, 2018). ZIB, Forschungscampus MODAL. Original: [LINK: verify both references and link them].

**Goal.** Show how a bandit that learns which heuristic to run during the search finds good solutions faster than
a fixed or random choice.

**Instances.** 30 to 60 small MIPs from seeded generators (set cover, capacitated facility location, combinatorial
auctions, independent set), or a small MIPLIB 2017 subset that solves in minutes.

**Method.** An external large neighbourhood search loop around SCIP through PySCIPOpt (SCIP is Apache 2.0). Five
neighbourhoods written by you: random fixing, fixing where the incumbent agrees with the LP solution, a local
branching constraint, crossover of two incumbents, and a mutation of the incumbent. Each sub-MIP runs with a node
limit. A reward per call that mixes "found a better solution", the gap closed, and the time spent. Selection
strategies: uniform random, epsilon-greedy, UCB1 and Exp3. Metric: the primal integral over a fixed time limit, plus
the final gap.

**Stretch.** Compare your external loop with SCIP's own built-in adaptive LNS heuristic switched on and off.

**Figures.** Median primal gap over time per strategy; how often each neighbourhood is chosen as the search goes on;
a table of primal integrals.

**Why it matters for decision science.** The same exploration and exploitation trade-off runs A/B tests,
recommendations and pricing experiments. Say this in one line on the portfolio, no more.

---

## S7. What conflict analysis buys a MIP solver

**After:** the conflict analysis work of J. Witzig, T. Berthold and S. Heinz (ZIB, with FICO), for example
*Experiments with Conflict Analysis in Mixed Integer Programming* (CPAIOR 2017). Original: [LINK: verify and link].

**Goal.** Measure, with a clean experiment, how much conflict analysis changes nodes and running time, and
understand where learned constraints come from.

**Part 1, the experiment.** SCIP through PySCIPOpt with conflict analysis on (default) and off, on 30 to 50
instances that solve in under 10 minutes, three permutation seeds each. Report shifted geometric means of time and
nodes, split by difficulty, and say clearly that the solver version, test set and machine differ from the paper's.

**Part 2, the mechanism.** A small depth-first branch-and-bound for 0-1 programs with the LP relaxation solved by
HiGHS. When a node's LP is infeasible, build a globally valid constraint from it (a no-good from the branching
decisions, then a stronger one aggregated from the infeasibility proof) and add it to every later node. Count the
nodes saved.

**Figures.** Time and node ratios by difficulty bracket; nodes with and without learning in the toy solver.

---

## S8. Steiner trees by branch-and-cut

**After:** T. Koch, G. Gamrath, S. Maher, D. Rehfeldt, Y. Shinano, *SCIP-Jack: Advances in Solving Steiner Tree
Problems and Variants* (ZIB, Forschungscampus MODAL), and G. Gamrath et al., *SCIP-Jack: a solver for STP and
variants with parallelization extensions*, Mathematical Programming Computation (2017). Original: [LINK: verify].

**Goal.** Solve the Steiner tree problem in graphs exactly on small instances and see how much presolve reductions
matter.

**Instances.** Small public SteinLib instances (for example the B and C series) with their known optimal values.

**Method.** The directed cut formulation on the bidirected graph with a terminal as root. A cutting-plane loop:
solve, find violated cuts with max-flow from the root to each terminal, add them, repeat until none is violated.
Simple reductions before solving: drop non-terminals of degree one, contract non-terminals of degree two, and one
distance-based edge test. Then the prize-collecting variant through a transformation to a rooted directed problem.

**Figures.** An instance before and after reductions; the optimal tree; a table of graph size after reductions,
cuts added, time, and the gap to the known optimum (which should be zero).

---

## S9. Finding cycles in a non-reversible Markov chain

**After:** I. Beckenbach, K. Fackeldey, A. Grever, L. Eifler, J. Witzig, A. Gleixner, M. Weber,
*Mixed-Integer Programming for Cycle Detection in Nonreversible Markov Processes* (ZIB, with FU Berlin).
Original: [LINK: the published version and its exact author list].

**Goal.** Find a cyclic structure in a Markov chain that does not satisfy detailed balance, by grouping states into
an ordered ring of clusters that carries as much net flow as possible.

**Toy instance.** A 2D potential with three wells plus a rotational drift, discretised into 30 to 60 states, with a
transition matrix and its stationary distribution computed from it.

**Method.** Write your own formulation: binary assignment of states to clusters, every cluster non-empty, an
objective that rewards net probability flow from each cluster to the next one in the ring plus a coherence term.
Linearise the products of binaries yourself and solve with HiGHS or SCIP. Compare with a spectral clustering
baseline (optionally the `pygpcca` package).

**Figures.** Clusters drawn on the potential landscape; net flow around the ring; a comparison table against the
baseline.

---

## S10. Can you trust an A/B benchmark?

**After:** M. Ghannam, D. Kamp, G. Mexi, M. Pfetsch, S. Pokutta, *Deterministic Benchmarking in Shared Environments*
(ZIB, TU Berlin, TU Darmstadt; Research Campus MODAL, MATH+). Original: [LINK: the paper or report, when public].

**Goal.** Show that wall-clock comparisons between two solver settings can flip when other jobs share the
machine, and that a measure of work done, not time taken, gives the same answer every run.

**Setup.** One Linux machine (a cloud VM is fine). Two settings of an open solver (for example SCIP with default
heuristics and with heuristics off) on 20 to 30 small instances. Background load from 0 to N co-running jobs
(`stress-ng` or more solver runs), several repetitions per level.

**Method.** For every run record wall time, CPU time, and hardware instructions retired (`perf stat`). Count how often
the A/B verdict per instance changes across repetitions and load levels for each measure. Then write a tiny
branch-and-bound in Python or C with two counters (loop iterations and function calls) and show the counts are
identical across runs. Keep the counter your own; the poster's tool is the authors' work.

**Figures.** Verdict flips per measure against load level; the spread of wall time against instruction counts for the
same run; rank correlation between work counts and wall time on an idle machine.

**Why it matters for decision science.** It is the same question as a noisy A/B test: is the difference real, or
is it what else was running? Say this in one line on the portfolio.

---

## S11. A feasibility pump and a tabu search, CPU and GPU

**After:** *CHAP: A Hybrid GPU-CPU MIP Heuristic*, G. Mexi, T. Berthold, A. Gleixner, T. Koch, S. Pokutta and
colleagues (ZIB, TU Berlin, HTW Berlin, Fair Isaac Deutschland; Research Campus MODAL, MATH+; first author and full
list to verify). Original: [LINK].

**Goal.** Two primal heuristics for binary programs that cooperate through one shared pool of solutions, one on the
CPU and one on the GPU.

**Instances.** Generated set cover, independent set and knapsack-style binary programs, a few hundred to a few
thousand variables.

**Method.** A feasibility pump: alternate rounding the LP solution and projecting the rounded point back onto the LP
feasible region (HiGHS for the LPs). A tabu search over single-variable flips whose move scores (how many constraints
become satisfied or violated) are computed for all variables at once as tensor operations in PyTorch, on a GPU
(free Colab is enough) or on the CPU for comparison. A shared pool: each heuristic starts from the other's best
solutions.

**Figures.** Best objective over time for pump alone, tabu alone, and both together; speed of move scoring on CPU
against GPU as the instance grows.

---

## S12. Building air cargo pallets on time

**After:** the unit load device build-up scheduling part of *Flight Planning & Air Cargo Management*, M. Blanco,
R. Borndörfer, P. Maristany de las Casas, A. Schienle, M. Weiser and colleagues (ZIB, with Lufthansa Systems and an
air cargo partner; Research Campus MODAL, MATH+; author list and partners read from a blurred photo, verify).
Original: [LINK].

**Goal.** Decide when to build up each cargo pallet (ULD) for its outbound flight, so that every pallet is ready
before departure, workstations are never over capacity, and pallets of the same flight are built in batches.

**Toy instance.** One day, 10 to 15 outbound flights, 2 to 5 pallets each, 4 to 6 workstations, shipment availability
times, build-up durations, cut-off before each departure. Seeded generator.

**Method.** A time-indexed MIP first. Then a logic-based Benders decomposition: a master problem chooses batches and
time windows, a subproblem checks whether the batches can be sequenced on the workstations, and every infeasible
subproblem adds a cut to the master. Compare solve times as the day gets busier.

**Figures.** Gantt chart of the workstations; batches per flight; solve time of the MIP against the decomposition.

---

## Not included

*121 Patchworked Curves of Degree Seven* (IOL Lab) is pure mathematics (Hilbert's 16th problem) and does not serve
the job search. Leave it out.

*Heuristics for Quadratic Optimization* (Mexi, Hendrych, Designolle, Besançon, Pokutta) is built on Boscia, the
solver from your own lab. Do not make it a study: next to your real ZIB work, a reader could take it for your
project. If you want something here, ask the Boscia maintainers for a small, real contribution (a test, an example,
a documented heuristic option), get it reviewed and merged, and link the pull request from the radiotherapy case.
