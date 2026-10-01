# CLAUDE.md: Arda Noyan Karasoglu, portfolio v2

This file is the brief for rebuilding Arda's portfolio from scratch. Read all of it before writing code. The visual
reference is `design/concept.html` (a working, single-file prototype of the home page and the Integer Hull room).
Its readable sources are in `design/src/` (`geometry.js`, `hull-scene.js`, `pieces2d.js`, `studies-art.js`, `app.js`,
`style.css`, `body.html`); `concept.html` is those files concatenated, plus the room's plate still as a data URI,
so read the sources rather than the bundle.
When this brief and the prototype disagree, this brief wins. When Arda's own words in the chat disagree with both, Arda wins.

---

## 0. TL;DR

- **Who:** Arda Noyan Karasoglu, industrial engineer (B.Sc. Bilkent 2026). Optimization and decision science. Guest researcher at the Zuse Institute Berlin (IOL Lab), Jul to Oct 2026.
- **Goal:** get interviews for data science, decision science and operations research roles in Berlin. Secondary: master's and doctoral applications in optimization.
- **The 30-second test:** a recruiter who lands on `/` must find, without scrolling past the second screen: who he is, which roles he wants, three projects with real numbers, the email, and the CV.
- **Concept, "wall and room":** a calm, light plaster wall for the person and the work. Every interactive piece hangs on the wall as a dark plate and opens into its own night room.
- **Signature piece, "Integer Hull":** a WebGL marble polytope that is cut by valid inequalities until every corner is an integer point. It is the cutting-plane method, and it is also how a sculptor works: removing everything that is not the piece.
- **Studies:** small, honest reproductions of published ZIB work (bandit-driven solver heuristics, trustworthy A/B benchmarking, conflict analysis, GPU heuristics, Steiner trees, rail timetabling, crew pairings, flight paths, air cargo build-up, LLM pruning, surgery scheduling, Markov chain cycles) that Arda builds himself on toy data. On the wall they form a drawer of small night plates, one per study, each showing that study's real result. Full credit to the original authors; a study shows on the site only when it is finished. Build briefs: `studies/STUDIES.md`.
- **Out of scope for v1 (Arda's decision):** paintings, sculptures and client websites. Keep a disabled `/studio` route behind a flag for later.

---

## 1. Non-negotiables

1. **Honesty.** Every number, title, date and claim on the site comes from `content/facts.ts`, and every entry there has a `source` and a `status` (`confirmed` or `confirm`). Do not render any fact whose status is `confirm` in a production build: show it in dev with a visible `[CONFIRM]` marker instead. Never invent metrics, skills, employers, awards, quotes or testimonials. If something is missing, leave a labelled placeholder like `[YOUR PART]` and list it in your report.
2. **Credit and confidentiality.** Never list another person's or team's project as Arda's. Other people's research appears only as a clearly labelled study (section 6.3) with full credit. Team work says "team of six" and names advisors. The Hayat Finans customer data is confidential: show method and results only, never data, screenshots of data, or row-level examples. The ZIB work is unpublished: describe it only at the level written in section 6 of this brief. Do not name ZIB colleagues other than what is written here unless Arda adds them.
3. **Identity and contact.** Name in ASCII everywhere: `Arda Noyan Karasoglu` (matches CV and LinkedIn). The only email is `karasoglu@zib.de`. Never use `ardakarasoglu@gmail.com`. No phone number anywhere on the site. LinkedIn: `https://www.linkedin.com/in/ardanoyankarasoglu`.
4. **Copy rules.** No em dashes anywhere (use commas, colons, periods or parentheses). Plain, short sentences. None of: "passionate", "leverage", "cutting-edge", "seamless", "where X meets Y", "I'm a ... who loves ...", stacked triplets of adjectives, emoji, exclamation marks. Ranges are written "Jul to Oct 2026" or with an en dash; never an em dash.
5. **The reference site is mood only.** Arda likes the structure and feel of ashe.ai (a personal home with portrait and voice, a timeline, interactive pieces with their own pages). Do **not** fetch, scrape, download or copy anything from that site: no code, shaders, models, images, logo, layout specifics, copy or typography. Never reproduce or approximate her artwork "Fleur qui regarde" or anything recognisably derived from it (a flower, an eye, a gold ring, a plinth, a levitating stem). Everything here is original and already specified.
6. **No AI-template look.** Banned: Inter, Space Grotesk, Manrope, Fraunces, Geist, JetBrains Mono, purple or blue gradients, glassmorphism, glow, gradient text, emoji bullets, skill bars or percentages, animated counters, custom cursors, scroll-jacking or smooth-scroll libraries (no Lenis), tilt cards, floating 3D blobs, typewriter text, rounded cards with drop shadows on every block, mono uppercase eyebrow above every heading.
7. **Safety rails.** Work on branch `v2`. Never deploy to production, change DNS, or buy anything (domains included) without Arda's explicit OK in the chat. Preview deployments are fine. Do not delete the existing Vercel project.

---

## 2. Audience and jobs to be done

| Visitor | Arrives from | Needs in under a minute |
|---|---|---|
| Recruiter or hiring manager (Vinted, Zalando, QuantCo, Prior Labs, banks, consultancies) | link on CV or LinkedIn | role fit, 3 proofs with numbers, CV PDF, email |
| Technical interviewer | same | method depth: formulations, models, code, what Arda personally did |
| Admissions or a lab (TU Berlin, IOL) | email or application | research maturity, rigour, honesty about level |

Everything above the fold serves the first row. Depth lives one click away (case pages, the room).

---

## 3. Creative direction

**Wall (home, case pages, CV).** Cool plaster ground, ink text, hairline rules, inscriptional display type for names and titles, a humanist-grotesk for reading, mono for dates, tags and data. Asymmetric 12-column grid. Lots of air. One accent: sanguine (red chalk), used sparingly for marks and active states, never for large fills on the wall.

**Plates.** Every piece appears on the wall as a dark plate (night ground, 4:3.4), like a framed photograph. Plates hold live 2D sketches (Zigzag, Roof Packing) or a still of a WebGL room (Integer Hull). Studies use smaller plates of the same kind, each with a label bar inside the plate (7.3a).

**Room (each piece's own page).** Full-screen night room. The object sits in a field of faint lattice points. A wall label sits bottom-left (title, artist and year, medium, short text, live readout). A solver timeline (scrubber) sits bottom-right. A back link top-left, a one-line instruction top-right.

**Motion.** One orchestrated moment per screen. On the wall: almost none (hover underline, plate image scale 1.025, details open). In the room: the cut sequence (red chalk line drawn around the stone, then the chip slides off and fades), a slow turntable, drag to turn. Easing `cubic-bezier(0.16, 1, 0.3, 1)`. Everything respects `prefers-reduced-motion` (see section 9).

**Why this works for Arda.** Industrial engineer plus painter and sculptor. The site never says "creative" or "artist"; it shows the maths as an object you can turn in your hand. Recruiters see clarity and proof; technical readers see a correct cutting-plane method with a live LP bound and gap.

---

## 4. Design tokens

Port these exactly (they are the `:root` block of `design/concept.html`). Put them in `app/tokens.css`.

```css
:root {
  /* wall */
  --paper: #ecece9;      /* cool plaster ground */
  --paper-2: #e1e1dd;    /* wells, portrait frame */
  --ink: #151617;        /* text, 15.3:1 on paper */
  --ink-2: #55585c;      /* secondary text, 6.0:1 on paper */
  --rule: #c9c9c4;       /* hairlines */
  --chalk: #a8432b;      /* sanguine on paper, 5.1:1 */
  /* night: plates and rooms */
  --night: #0b0c0d;
  --night-2: #131517;
  --stone: #e8e6e1;      /* text on night, 15.7:1 */
  --dust: #a19f9a;       /* secondary on night, 7.4:1 */
  --night-rule: #26292c;
  --chalk-night: #d46e54; /* sanguine on night, 5.7:1 */
  /* type */
  --display: "Marcellus", "Optima", "Candara", "Segoe UI", serif;
  --text: "Instrument Sans", "Helvetica Neue", "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  --math: "STIX Two Text", "Times New Roman", serif;   /* italic only, for α, β and inline variables */
  /* rhythm */
  --gutter: clamp(16px, 4vw, 56px);
  --col-gap: clamp(16px, 2vw, 28px);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

**Type scale** (fluid, from the prototype):

| Role | Face | Size | Line height | Notes |
|---|---|---|---|---|
| Name (h1 on home) | Marcellus 400 | `clamp(2.6rem, 5.4vw, 4.6rem)` | 1.0 | `text-wrap: balance` |
| Section title (h2) | Marcellus | `clamp(2rem, 3.6vw, 3.25rem)` | 1.02 | |
| Case title (h3) | Marcellus | `clamp(1.6rem, 2.4vw, 2.125rem)` | 1.1 | |
| Big figure | Marcellus | `clamp(2.2rem, 3.6vw, 3rem)` | 1.0 | lining, tabular numerals |
| Intro | Instrument Sans 400 | `clamp(1.125rem, 1.6vw, 1.3125rem)` | 1.5 | max 62ch |
| Body | Instrument Sans 400 | 1rem | 1.6 | |
| Small | Instrument Sans | 0.8125 to 0.9375rem | 1.45 | |
| Data, dates | IBM Plex Mono 400 | 0.75rem | | letter-spacing 0.02em |
| Labels | IBM Plex Mono | 0.6875rem | | uppercase, letter-spacing 0.14em, use sparingly |
| Room title | Marcellus | `clamp(2.2rem, 4.2vw, 3.6rem)` | 1.0 | |

Self-host all four families with `next/font` (Google): Marcellus 400; Instrument Sans 400, 500, 600; IBM Plex Mono 400, 500; STIX Two Text italic 400. Use `display: swap` and the `adjustFontFallback` defaults so there is no layout shift.

**Grid.** Container max-width 1360px, side padding `--gutter`. 12 columns, gap `--col-gap`. Breakpoints: 1040px and 760px (see section 7 for each section's layout at each).

**Shape.** Radius 2px on plates and figure wells, 999px on chips and small buttons, 0 elsewhere. Borders are 1px hairlines. No shadows on the wall.

**Focus.** `outline: 2px solid var(--chalk)` (wall) or `var(--chalk-night)` (night), offset 3px, on `:focus-visible`.

**Small marks.** List bullets and timeline tags use a 6px square rotated 45 degrees, 1px border (a "lattice point" mark). The site mark is a small polytope line drawing (inline SVG in the prototype header).

---

## 5. Information architecture

| Route | Page | Notes |
|---|---|---|
| `/` | Home (wall) | About, Selected work, Studies, Timeline, Pieces, Contact |
| `/work/robust-radiotherapy-scheduling` | Case | flagship, Bilkent IE 490 then ZIB |
| `/work/income-prediction-digital-bank` | Case | Hayat Finans |
| `/work/branch-reporting-sql` | Case | DenizBank |
| `/work/pvhane` | Case | product |
| `/studies/[slug]` | Study (wall) | v1.1, only for studies with `status: "done"` |
| `/pieces/integer-hull` | Room (night) | WebGL, the signature |
| `/pieces/zigzag` | Room (night) | v1.1: v1 can ship the plate only |
| `/pieces/roof-packing` | Room (night) | v1.1: v1 can ship the plate only |
| `/cv` | CV (wall) | HTML CV with A4 print stylesheet and a PDF link |
| `/colophon` | small page | fonts, stack, how the pieces work, last updated |
| `/404` | "Infeasible" | see section 7.9 |
| `/studio` | disabled | behind `NEXT_PUBLIC_STUDIO=0`, returns 404 for now |

Redirects from the old site (permanent): `/work` to `/#work`, `/research` to `/work/robust-radiotherapy-scheduling`, `/about` to `/`.
Keep `/Karasoglu_Arda_CV.pdf` working, served from `public/` (Arda will drop in the current PDF).

Header nav (all wall pages): Work, Studies, Timeline, Pieces, Contact (anchors on `/`), and "CV" (to `/cv`). Hide "Studies" while no study is done. Mark plus "A. N. Karasoglu" on the left links to `/`.

---

## 6. Content and facts

Create `content/facts.ts` (typed) and `content/site.ts` (copy). All copy on the site comes from these two files or from MDX case pages. The prototype contains the full, approved draft copy: port it verbatim, then apply the statuses below.

### 6.1 Facts register

| Key | Value | Source | Status |
|---|---|---|---|
| name | Arda Noyan Karasoglu | CV 2026 | confirmed |
| roleLine | Industrial engineer. Optimization and decision science. | brief | confirmed |
| email | karasoglu@zib.de | CV 2026 | confirmed |
| linkedin | https://www.linkedin.com/in/ardanoyankarasoglu | CV 2026 | confirmed |
| locationLine | Relocating to Berlin | CV 2026 header | confirmed |
| availability | Available now | CV 2026 summary | confirmed |
| workAuth | No visa sponsorship required | CV 2026 | confirm (public wording) |
| zib.role | Guest Researcher, Interactive Optimization and Learning (IOL) Lab, Zuse Institute Berlin | CV 2026 | confirmed |
| zib.dates | Jul 2026 to Oct 2026 | CV 2026 | confirmed |
| zib.work | Reformulated a TFRT planning model as a min-max robust program, implemented in Julia on Boscia.jl and FrankWolfe.jl; log-sum-exp smoothing of the max terms; proof of schedule-invariance of the min-sum objective (removes a symmetry class); traced the main runtime cost to repeated linear-minimization oracle calls | CV 2026 | confirm (level of detail allowed in public) |
| tfrt.instance | five organs at risk, five subplans, 35 fractions, head-and-neck | old site /research | confirm |
| tfrt.priceOfRobustness | 14.6% | old site /research | confirm |
| tfrt.adaptiveGain | 3.2% from one mid-course re-imaging | old site /research | confirm |
| tfrt.advisor | Asst. Prof. Ayşenur Karagöz (Bilkent) | CV | confirmed |
| hayat.records | 11,714 masked customer records | HYFGT poster | confirm |
| hayat.mape | 171.2% (rule-based multiplier) to 33.6% (LightGBM), held-out test set | HYFGT poster | confirm |
| hayat.r2 | R² about 0.50 on log-income (LightGBM) | CV 2026 | confirmed |
| hayat.team | team of six; academic advisor Prof. Savaş Dayanık | HYFGT poster, CV | confirmed |
| hayat.myPart | [YOUR PART] | Arda | missing |
| deniz.dates | Jul 2025 to Sep 2025 | CV 2026 | confirmed |
| deniz.scope | 50+ branches; daily and monthly KPIs (rates, income, expenses, volumes) | CV 2026 | confirmed |
| deniz.saving | about 40% less preparation time | CV 2026 | confirmed |
| pvhane | browser tool, address search, roof drawing, TypeScript layout engine (setbacks, obstacles, pitched and flat-rack mounting, limit-angle row pitch, grid-offset search), live kWp, PVGIS 5.3 yield; dealer pilot proposed to Kıvanç Energy | CV 2026 | confirmed |
| kivanc | Project Management Intern, Solar Development, Jun to Aug 2024, Adana and Mersin | CV 2026 | confirmed |
| qnb | Finance Intern, QNB Finansbank, Istanbul, 2022 | CV 2026 | confirmed |
| education | B.Sc. Industrial Engineering, Bilkent University, Sep 2021 to Jun 2026, ABET-accredited, taught in English | CV 2026 | confirmed |
| languages | Turkish native; English C1 (IELTS 7.0); German B1, improving | CV 2026 | confirmed |
| gpa | do not show | rule | n/a |

### 6.2 Case pages (MDX)

Template for every `/work/[slug]` page, top to bottom:

1. Back link to `/#work`, then title (h1, Marcellus), one-line summary.
2. Meta grid (mono): Year, Kind (Research, Industry, Product), Where, Team, My part, Stack.
3. Key figure: the same figure as on the home row, larger, with a caption that states the scale.
4. Sections: **Problem**, **Method** (KaTeX for math, rendered server-side), **Result**, **My part**, **What I would do next**, **Credits**, **Links** (code, report PDF, related piece).
5. Prev and next case at the bottom.

Rules: "My part" is mandatory and specific. Formulations come from Arda's reports (IE 490 report, HYFGT booklet); never write a formulation that is not in his material. Link the Integer Hull or Zigzag piece from the TFRT case ("the method behind the solver") and Roof Packing from PVhane.

### 6.3 Studies

Studies live in `content/studies.ts`:
`{ code, slug, group: "solver" | "transport" | "science", title, credit, originalUrl, status: "planned" | "in-progress" | "done", whatIBuilt, tags, sketch, result, figure, repoUrl }`.

- Only `done` studies render in production. A `done` study must have `credit`, `originalUrl`, `whatIBuilt`, `result` (with the instance size), `figure` and `repoUrl`, or the build fails.
- `figure` is the real result from Arda's repo, exported for the plate as described in `studies/STUDIES.md` (rule 8). `sketch` names the study's generative sketch, ported from `design/src/studies-art.js` (one module per study, same `init`, `draw(ctx, w, h, t, state)` and `still` API). A sketch illustrates the problem; it is never shown as a result.
- With `NEXT_PUBLIC_SHOW_PLANNED=1` (local development only) planned studies render with their sketch and a dashed "Planned" chip, exactly as in the prototype, so the layout can be reviewed with all twelve. Never in production or preview builds.
- The credit line names the original work and its authors as published ("After *Title* by A, B and C (ZIB, with Partner)"). The section intro says these are reproductions on toy data for learning.
- Titles are Arda's own descriptive titles (as in the prototype), never the original paper title presented as his.
- The twelve candidate studies and how to build each are in `studies/STUDIES.md`. Arda will build three or four of them. Arda builds them in separate repos, one Claude Code session per study, then adds the entry here.

---

## 7. Section specs

### 7.1 Header
Height 64px, hairline bottom border, wraps on small screens (mark row, then nav row). No hamburger menu: four or five short links fit.

### 7.2 About (first screen)
- Desktop: portrait in columns 1 to 5 (4:5), text in columns 7 to 12, bottom-aligned.
- 1040px: portrait 1 to 5, text 6 to 12. 760px: stacked, portrait max 340px wide.
- Text stack: h1 name; role line; reach row (email as selectable mono text, "Copy email" button, LinkedIn); intro paragraph; second paragraph; "Open to data science, decision science and operations research roles in Berlin" link (underline in sanguine, arrow) to `#contact`; facts list (Relocating to Berlin, Available now, No visa sponsorship required); "More about me" disclosure with the education and languages paragraph.
- Portrait: Arda supplies it. Art direction: 4:5, natural window light, plain light wall, shoulders up, looking slightly off camera, dark plain top, no lanyard, no badge, no "open to work" frame. Serve AVIF and WebP via `next/image`, priority loading, with a blurred placeholder. Caption in mono: "Arda Noyan Karasoglu. Berlin, 2026."
- Copy email: `navigator.clipboard.writeText` inside the click handler; on success the button reads "Copied" for 1.8s; on failure select the email text and read "Selected, press Ctrl+C". Also render a normal `mailto:` link on the email text.

### 7.3 Selected work (four rows)
Row grid: meta in columns 1 to 3 (mono year, kind label, organisation), main in 4 to 8 (title, summary, big figure with label, "Read the case" link to the case page, stack line in mono), figure in 9 to 12 (dark well). At 1040px: meta becomes one inline row, main 1 to 7, figure 8 to 12. At 760px: everything stacks.

On the home page the "Read the case" control is a link to the case page (the prototype uses an inline disclosure only because it is a single file).

Figures, all drawn to scale and theme-token coloured:
- **TFRT:** the uncertainty-set schematic (canvas 2D, from the prototype): a box in (β, α) cut by two ratio bounds through the origin, nominal point, worst case at a corner. No numeric ticks; caption says "schematic".
- **Hayat Finans:** two horizontal bars on one scale, 171.2% and 33.6%, the model bar in sanguine.
- **DenizBank:** two columns, before and after (relative), "about −40%".
- **PVhane:** the four-step path as an ordered list in mono on night.

### 7.3a Studies (a drawer of small night plates)
The reference is the prototype's Studies section (`design/concept.html#studies`, all twelve shown there as planned, with sketches).

- **Groups.** One block per theme, in this order: Inside the solver, Transport, Learning, health and science. Header row: two-digit index in sanguine mono (01, 02, 03, renumbered when a group is hidden), the theme as an uppercase mono label, the count ("2 studies") right-aligned in mono ink-2, hairline below. A group with no finished study is hidden. The whole section and its nav link are hidden while no study is done.
- **Grid.** Three columns on desktop, two at 1040px and below. Row gap `clamp(36px, 4vw, 56px)`, column gap as the page grid. Every plate in a group has the height of a single-column plate at 0.8 of its width, set with container units on the grid (`container-type: inline-size`; `height: calc((100cqw - (cols - 1) * gap) / cols * 0.8)`), so a card spanning two columns reads as a panorama with the same height as its neighbours.
- **Which cards are wide** (span 2), by the number n of finished studies in the group. Three columns: n = 1, a feature card across all three columns with the plate in columns 1 to 2 and the text in column 3; n = 2, wide then single; n = 3, three singles; n = 4, wide and single, then single and wide; n = 5, wide and single, then three singles. Two columns: n = 1, one wide card; n = 2, two singles; n = 3, wide then two singles; n = 4, wide, two singles, wide; n = 5, wide, then two rows of two. Give the wide slot to the study whose figure is a timeline or a chart over time.
- **Card.** Plate on top, text 18px below. Plate: the room's night radial gradient, 2px radius, a 1px inset hairline at 4% stone. A label bar inside the top of the plate, in mono: the code in stone ("S10"), the kind in dust ("result"; "sketch" on planned cards in development), and the status chip on the right (planned: dashed outline and hollow diamond, "Planned"; done: solid sanguine diamond and outline, "Finished"). The figure fills the plate below the bar; nothing is drawn under the bar.
- **Text.** Title as h4 in Marcellus 1.375rem with balanced wrapping; credit line in 0.8125rem ink-2 with the original title in italics; "What I built" in 0.9375rem; method tags in mono ink-2; then the links "Code" and "Original work" (and "Read the study" once `/studies/[slug]` ships in v1.1). Wide and feature cards split the text into two columns: title and credit, then description, tags and links.
- **Plate content.** A done study shows its real result figure, labelled "result", and the result line under the description states the instance size. The generative sketch only appears on planned cards in development and, in v1.1, on the study page under the label "Sketch of the problem".
- **760px and below.** Each group becomes a horizontal drawer: cards at 84% of the width, `scroll-snap-type: x mandatory` with `scroll-snap-align: start`, the drawer bleeding to the screen edges (negative gutter margin, gutter padding, `scroll-padding-inline` equal to the gutter), scrollbar hidden, `overscroll-behavior-x: contain`. The count wraps under the label and gains " · swipe". The drawer gets `tabindex="0"`, `role="region"` and an aria-label ("Transport, scrolls sideways") only while it actually overflows, so desktop keyboard users get no dead tab stop. Plates are 4:3.3. No horizontal scroll on the page itself.
- **Motion.** All study canvases run through one `StudyPlate` client component: device-pixel-ratio sizing, one shared 30 fps loop, drawing only the plates in view (IntersectionObserver), paused while the tab is hidden, and each sketch's fixed `still` frame under reduced motion. Each canvas has `role="img"` and an aria-label that says what it shows. No hover zoom while cards are not links; once they link to study pages, use the Pieces hover (figure scales to 1.025).

### 7.4 Timeline
Filter chips (All, Research, Industry, Projects, Education) with counts, `aria-pressed`, filtering by `data-cat`. Rows: date (mono, 2 columns), title (Marcellus 1.25rem, 5 columns), organisation and place (3 columns), tag (2 columns, right, lattice mark, research tags in sanguine). At 760px: date and tag on one line, title and org below. Newest first. Entries exactly as in the prototype. Each row links to its case page or piece when one exists.

### 7.5 Pieces (three plates)
Three columns (two at 1040px, one at 760px). Each: plate, title (Marcellus 1.5rem), mono meta (year, medium), one or two sentences, and a text link. Integer Hull's plate is a still image (see 8.10) linking to the room; the plate image scales to 1.025 on hover. Zigzag and Roof Packing run live on their plates (canvas 2D, lazily started with IntersectionObserver, paused off-screen), with a small control in the plate's bottom bar.

### 7.6 Contact
Mono label "Contact", the email very large in Marcellus (`clamp(1.9rem, 5vw, 4.2rem)`), Copy button, LinkedIn, and the availability line. Optional v1.1: a "Send a note" form that posts to a server action using Resend, with a honeypot field and rate limiting. Do not add a form in v1.

### 7.7 Footer
"© 2026 Arda Noyan Karasoglu", the colophon line, a link to `/colophon`, and "Last updated" from the build date.

### 7.8 CV page
HTML version of the current one-page CV (Arda's LaTeX CV is the source: same sections, same wording, no GPA). A4 print stylesheet (`@page { size: A4; margin: 12mm }`), wall colours removed in print, links printed as text. A "Download PDF" link to `/Karasoglu_Arda_CV.pdf`.

### 7.9 404, "Infeasible"
Title "Infeasible". Text: "No point satisfies all of these constraints. The page you asked for does not exist." A small canvas drawing of three half-planes whose shaded regions do not overlap. Link back home.

---

## 8. The Integer Hull room (signature piece)

Port the prototype's implementation (`IH` in `design/src/geometry.js` and `HullScene` in `design/src/hull-scene.js`) to TypeScript. The logic is correct and tested in the prototype; keep it, improve the structure.

### 8.1 Files
```
lib/integer-hull/geometry.ts    pure functions, no DOM (port of IH)
lib/integer-hull/presets.ts     the 30 [seed, attempt] pairs
lib/integer-hull/scene.ts       three.js scene, imperative (port of HullScene)
lib/integer-hull/marble.glsl.ts noise and marble shader chunks
components/pieces/IntegerHullRoom.tsx   client component, dynamic import of three
tests/integer-hull.test.ts      Vitest
```

### 8.2 Mathematics (keep exactly)
- H-representation: planes `{n, d}` meaning `n·x ≤ d`. Vertex enumeration by plane triplets with feasibility check; faces as vertex sets on each plane ordered counter-clockwise seen from outside.
- Instance: 10 to 12 planes with Fibonacci-sphere normals around a centre near (2.5, 2.5, 2.5) and offsets 1.45 to 2.35; lattice box 0 to 5; integer points inside; their convex hull by exact integer arithmetic (gcd-reduced normals).
- Cuts are facets of the integer hull that cut the current block.
  - **Phase A (the solve):** while the LP optimum `argmax c·x` over the current block is fractional, add the facet most violated by it.
  - **Phase B (the finish):** add the remaining facets that still cut the block, deepest first, until the block equals the integer hull.
- Presets (use these; generating new instances at runtime is too slow on phones):
  `[[19,1],[23,24],[60,5],[63,1],[28,10],[32,7],[46,10],[21,12],[35,12],[68,18],[67,18],[25,19],[41,21],[59,24],[65,30],[58,37],[61,38],[15,43],[30,43],[42,47],[53,49],[69,51],[7,56],[51,57],[29,58],[3,61],[6,62],[14,67],[20,69],[52,71]]`
  with `instance(seed, attempt)` reproducing each one in about 7 ms.
- Readout per step: phase (Relaxation, Cutting, Solved, Finishing the hull, Integer hull), "Cut k of m", LP bound (2 decimals), best integer, gap `(z_LP − z_IP)/|z_IP|` as a percentage with one decimal.

### 8.3 Tests (Vitest), for every preset
1. Every vertex of the final block is integral.
2. Every integer point of the initial block satisfies every cut (cuts are valid).
3. The LP bound never increases from one step to the next.
4. At `solvedAt` the LP optimum is integral and equals the best integer point.
5. Volume strictly decreases at every cut.

### 8.4 Scene
- three.js (current npm release), imperative, inside one client component; load it with `dynamic(() => import(...), { ssr: false })` only on the room route.
- Camera: perspective, fov `max(24°, 2·atan(0.2/aspect))`, position (0, 0.7, 9.4), look at (0, 0.05, 0), or (0, −0.95, 0) when aspect < 0.9 so the stone sits above the label on phones.
- Lights (prototype values are for three r128 legacy lighting; with current three, multiply intensities by π and set `renderer.outputColorSpace = THREE.SRGBColorSpace`, then match the prototype by eye): hemisphere 0xdde5ee over 0x15171a at 0.42, key 0xfff2e4 at 1.32 from (−3.4, 4.8, 4.4), rim 0xbdd0e6 at 1.25 from (4.6, 1.4, −5.2), fill 0xffffff at 0.22 from (2.6, −3, 4.2). ACES filmic tone mapping, exposure 0.97, transparent clear colour (the CSS radial gradient is the room).
- **Marble:** `MeshStandardMaterial` (roughness 0.36) with `onBeforeCompile` injecting 3D simplex noise (Ashima Arts, MIT, keep the credit comment) and the `marble(vObj)` function from the prototype. The pattern is a solid texture in object space, so veins continue across every new cut face, as in real stone.
- Faint facet edges: `EdgesGeometry` at opacity 0.18, scaled 1.0015.
- Lattice field: integer points within radius 2.55 of the centre, round sprites, vertex colours fading with distance, and a depth fade in the shader so points in front of the stone disappear (no specks on the marble).
- Ghost of the relaxation: dashed edges of step 0 at opacity 0.2 once the first cut is made.
- Cut animation (about 2.3s): sanguine tubes draw around the section polygon (700 ms) on the stone's surface, hold 220 ms, swap the body to the next state, the chip (previous block intersected with the opposite half-space) slides along the cut normal, drops slightly, turns 0.3 rad and fades out; tubes fade.
- LP optimum: small sanguine sphere easing to the new vertex; HTML label "LP optimum (4.80, 3.96, 2.62)" or "Optimum (4, 3, 4), integral", flipped to the left near the right edge, dimmed when the vertex is behind the stone (raycast), hidden below 760px.
- At the final step: small sanguine dots on every vertex (each one is a lattice point).
- Interaction: drag to turn (y free, x clamped −0.7 to 0.9, inertia), click without dragging makes the next cut and pauses autoplay. Autoplay on entry: wait 1.2s, then cut; longer pause after the solve. Turntable 0.1 rad/s when idle.
- Pause rendering when the room is off-screen or the tab is hidden. Cap device pixel ratio at 2.

### 8.5 Controls (bottom right)
Play or Pause or Replay button; the timeline: a native `<input type="range">` (invisible, full size, keyboard accessible) over a drawn rail, ticks per cut (the solve tick in sanguine and taller), a diamond knob; legend "Relaxation", "Solved" (positioned at the solve tick), "Integer hull"; "New block" button (next preset). Escape returns to `/#pieces`.

### 8.6 Wall label (bottom left)
"Integer Hull" (h1), mono line "Arda Noyan Karasoglu, 2026. WebGL, computed in real time.", the paragraph from the prototype (hidden below 760px), the live readout (`aria-live="polite"`).

### 8.7 Accessibility
The canvas container has `role="img"` and a description. Add a "Steps as text" disclosure listing each cut with its phase and LP bound. All controls reachable by keyboard; visible focus.

### 8.8 Reduced motion
No autoplay, no turntable, no chip animation: steps change instantly, the room opens on the final integer hull. No view transitions.

### 8.9 Fallback
If WebGL is unavailable, show the still image with the wall label and a one-line note. Never a blank room.

### 8.10 Plate still
Generate the home plate image at build time or commit it: final integer hull, ghost and vertex dots visible, UI hidden, 760×646, AVIF and WebP. The prototype embeds one as a JPEG data URI you can start from.

### 8.11 Transition
Plate to room: View Transitions API with a shared `view-transition-name` on the plate image and the room stage, if the current Next.js and React versions support it (check the docs); otherwise a 300 ms cross-fade. Reduced motion: none.

---

## 9. The other pieces and figures (port from the prototype)

- **Zigzag (Frank-Wolfe).** Heptagon; objective ½‖x − t‖² with the target t under the pointer (idle: slow Lissajous drift that crosses the boundary); 40 iterations from vertex 0 with exact line search; plain steps versus away steps with an active set and drop steps; draws level sets clipped to the polygon, the path, iterates, the last oracle answer and the target; readout "40 steps · gap 3.1e-3" (or "< 1e-6"). Toggle "Away steps: on/off" with `aria-pressed`.
- **Roof Packing.** Random convex roof (trapezoid or rectangle, 10.5 to 14 m eave), 0.5 m setback by convex offset, a chimney with 0.3 m clearance, 1.134 × 1.722 m modules with 0.02 m gaps, 256 grid offsets searched with a 7 ms per offset animation, best layout kept; readout "n modules · x.x kWp" at 430 Wp. "New roof" button. Label it as an illustration of the idea, not the production engine.
- **Uncertainty set** and **bars**: as in 7.3.
- **Study sketches.** The twelve sketches in `design/src/studies-art.js` (A/B verdict flips, bandit shares, Steiner tree, conflict learning, feasibility pump, train graph, crew pairings, wind routing, cargo build-up, pruning grid, operating-room days, Markov ring). Port them as one module each under `components/studies/sketches/`, typed, unchanged in behaviour.

All 2D canvases: device-pixel-ratio aware, redraw on resize, colours from tokens, paused off-screen, static under reduced motion.

---

## 10. Tech stack

- **Next.js, App Router, TypeScript strict**, the current stable version (verify with Context7 before installing). Every route statically rendered.
- **Styling:** global `tokens.css` plus CSS Modules, ported from the prototype. No Tailwind in this project (it pulls designs toward its defaults). If Arda insists on Tailwind v4, map tokens with `@theme` and reset the default palette with `--color-*: initial`.
- **Content:** `content/*.ts` plus MDX for case pages (`@next/mdx`), `remark-math` and `rehype-katex` (server-rendered, KaTeX CSS self-hosted).
- **3D:** `three` from npm, imperative, room route only. No React Three Fiber, no postprocessing.
- **Fonts:** `next/font/google` (section 4).
- **Images:** `next/image`, AVIF and WebP.
- **SEO:** Metadata API, `sitemap.ts`, `robots.ts`, JSON-LD `Person` (name, jobTitle "Industrial engineer", knowsAbout, alumniOf Bilkent University, sameAs LinkedIn), canonical URLs, per-page OG images with `next/og` (wall: name and title in Marcellus on plaster with the polytope mark; rooms: the plate still).
- **Analytics:** Vercel Web Analytics only (cookieless). No other third-party scripts, no cookie banner.
- **Quality:** ESLint, Prettier, Vitest, Playwright, `@axe-core/playwright`, Lighthouse (CLI or the Chrome DevTools MCP).

---

## 11. Budgets and acceptance criteria

**Performance (mobile profile, Lighthouse):** Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100 on `/`, one case page and `/cv`. Home LCP < 1.5s (text or portrait), CLS < 0.02, home JS < 90 KB gzipped (no three.js on the wall). Room: interactive in < 2.5s on a mid-range phone, 60 fps on desktop.

**Accessibility:** WCAG 2.2 AA. Colour pairs as listed in section 4. Keyboard path through every control. Visible focus. `prefers-reduced-motion` honoured everywhere. Every canvas has a text alternative.

**Done means all of these pass:**
- [ ] `rg "\x{2014}"` over `app/ content/ components/` returns nothing, and none of the banned phrases in section 1 appear in rendered pages.
- [ ] Every rendered fact maps to `content/facts.ts`; no `confirm` fact renders in production.
- [ ] No `ardakarasoglu@gmail.com`, no phone number, no GPA anywhere in the build output.
- [ ] Home passes the 30-second test at 1440×900 and 390×844 (screenshots in the PR).
- [ ] No horizontal scroll at 360px. No console errors on any route.
- [ ] Integer Hull: geometry tests green for all 30 presets; scrubbing to the end shows "Integer hull" and "Gap 0.0%"; click cuts; Escape returns; reduced motion opens on the final state; WebGL-off shows the still.
- [ ] Timeline filters, copy buttons, details and links work with keyboard only.
- [ ] Old routes redirect. `/Karasoglu_Arda_CV.pdf` serves the new PDF.
- [ ] No study renders unless it is done; every rendered study has the credit line, the original-work link, the repo link and a result figure on its plate (never a sketch in production). Study drawers swipe at 390px with no page overflow.
- [ ] Lighthouse and axe results attached to the PR.

---

## 12. Workflow (phases and checkpoints)

0. **Read and plan.** Read this file. Open `design/concept.html` with the Playwright MCP at 1440×900 and 390×844, take screenshots, and click through: timeline filter, the Studies plates (and a swipe through one drawer at 390px), Zigzag toggle, New roof, Enter the room, scrub, New block, Escape. Inspect the repo. Report: what you will delete, the exact package versions (checked with Context7), and any conflict with this brief. Create branch `v2`.
1. **Wall, static.** Tokens, fonts, layout shell, content layer, header, About, Selected work rows, Timeline, Pieces (static stills), Contact, footer. **Checkpoint:** screenshots at 390, 768 and 1440 next to the prototype's; wait for Arda's "go".
2. **Wall, interactive.** Copy buttons, filters, Zigzag and Roof Packing plates, uncertainty-set figure, the `StudyPlate` component with the twelve sketches (shown with `NEXT_PUBLIC_SHOW_PLANNED=1`), the Studies drawers, hover and focus states.
3. **Integer Hull.** Geometry in TS with tests first, then the scene, controls, label, fallback, reduced motion, plate still, transition. **Checkpoint:** a short screen recording or a screenshot sequence of one full solve; wait for "go".
4. **Case pages, CV, 404, colophon,** redirects, OG images, sitemap, JSON-LD.
5. **QA.** Playwright e2e and visual screenshots, axe, Lighthouse, reduced-motion pass, text-only facts audit, em-dash and banned-phrase scan.
6. **Ship.** Push, Vercel preview, share the preview link with Arda. Production and the custom domain only after his explicit OK.

Commit small and often, with clear messages. After each phase, post a short report: what changed, screenshots, open questions.

---

## 13. Tools to install in Claude Code

Run these once before Phase 0.

```bash
# Official frontend design skill (craft guidance; this brief still wins)
/plugin install frontend-design@claude-plugins-official

# Browser for visual QA and screenshots
claude mcp add playwright npx @playwright/mcp@latest

# Up-to-date library docs (Next.js, three.js, MDX); needs a free Context7 API key
claude mcp add --scope user --header "Authorization: Bearer YOUR_API_KEY" --transport http context7 https://mcp.context7.com/mcp

# Performance traces and Lighthouse-style audits
claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest

# Deploys and logs (then run /mcp inside Claude Code to sign in)
claude mcp add --transport http vercel https://mcp.vercel.com
```

Vercel note: the current project `arda-portfolio` lives under the team scope `arda-bruno-projects`. Authorise that scope when the Vercel MCP asks, or deploy from a new project under Arda's personal scope; ask Arda which.

Optional later: the Figma MCP, to push the built pages into Figma for Arda to edit. Image tools may only retouch Arda's real photos (crop, upscale, background clean-up); never generate a portrait of him or any artwork.

---

## 14. Inputs Arda still has to provide

1. Portrait (art direction in 7.2).
2. The current CV as a PDF (from `Karasoglu_Arda_CV_2026.tex`).
3. Confirmation of every `confirm` fact in 6.1, especially the TFRT numbers, the Hayat Finans MAPE figures, and the public wording on work authorisation.
4. "My part" for the Hayat Finans team project (two lines).
5. OK on how much of the ZIB work to describe, and whether to name his ZIB collaborator.
6. GitHub links when ready (Boscia.jl pull requests, cleaned repos with synthetic data).
7. Which studies you will actually build (`studies/STUDIES.md`). If only three: S6 bandits in a MIP solver, S10 A/B benchmarking, S1 rail timetabling.
8. Domain choice. Available on Vercel when checked on 1 Oct 2026: `ardakarasoglu.com` (about $11.25 a year), `ardanoyan.com` (about $11.25), `karasoglu.dev` (about $9.99 the first year, $13 renewal). `karasoglu.com` is taken. Arda buys it himself.

---

## 15. Kickoff prompt (paste into Claude Code)

```text
Read CLAUDE.md fully, then open design/concept.html with the Playwright MCP at 1440x900 and 390x844 and click
through it. Before writing code, report: what in this repo you will keep or delete, the exact versions you will
install (check Context7), and anything in the brief you think is wrong. Then create branch v2 and work through
the phases in section 12, stopping at each checkpoint with screenshots.

Rules that override everything else: no invented facts or numbers (facts.ts with sources), no em dashes in any
copy, nothing copied or imitated from ashe.ai or any other site, karasoglu@zib.de is the only email, and never
buy anything or deploy to production without my explicit OK.
```
