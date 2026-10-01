# CLAUDE.md - Personal Portfolio of Arda Noyan Karaşoğlu

You are building the definitive personal portfolio website for Arda Noyan Karaşoğlu. This file is the single source of truth for content, design direction, stack, and build order. Read it fully before writing any code.

Usage: drop this file into an empty repo as `CLAUDE.md`, then start with Phase 0 below.

---

## 1. Mission

One site that covers everything Arda has done: freelance web projects, research, academic work, internships, and visual art. It must work for three audiences at once:

1. Recruiters and hiring managers (data science, quantitative finance, optimization roles in Europe)
2. Freelance web clients (restaurants, brands, founders who want a premium site)
3. Graduate admissions committees (German and European master's programs)

The positioning is the intersection of three fields, previously branded as the "Convergence Triangle": **optimization and data science**, **quantitative finance**, and **design and visual art**. The new site replaces the current one at ardanoyan.netlify.app.

---

## 2. Who Arda is (bio facts, verified)

- Full name: Arda Noyan Karaşoğlu
- B.Sc. Industrial Engineering, Bilkent University, Ankara. Graduated 18 June 2026.
- Guest researcher at Zuse Institute Berlin (ZIB), IOL "Interactive Optimization and Learning" unit, approximately July to October 2026, Berlin.
- From Adana, Turkey. Graduate of Adana Science High School. Currently based in Berlin.
- Painter, sculptor, and visual designer alongside the engineering work.
- Languages: Turkish (native), English (professional fluency, IELTS [VERIFY: 7.0 or 8.0]), German (B2).
- Freelance web developer and designer since 2025.

Short bio line to adapt for the hero (do not use verbatim, refine it):
"Industrial engineer working across optimization, data, and design. I build models by day and websites, paintings, and sculptures the rest of the time."

---

## 3. Content inventory

This is the complete body of work. Do not invent metrics, clients, dates, or outcomes. Anything not written here requires Arda's confirmation. Items marked [VERIFY] need his sign-off before going live.

### 3.1 Experience

**Zuse Institute Berlin (ZIB), IOL Lab. Guest Researcher. Jul - Oct 2026, Berlin.**
Research visit in the Interactive Optimization and Learning unit. Environment centered on Frank-Wolfe methods and the Boscia solver within the SCIP ecosystem (mixed-integer and convex optimization). [VERIFY exact project scope and what may be described publicly before writing detailed copy.]

**DenizBank. Finance and Data Analysis Intern. Jul - Aug 2025, Istanbul.**
Built SQL-based reporting automation used across 50+ branches, improving reporting efficiency by roughly 40%. This is the strongest quantified industry result; feature it.

**Kıvanç Enerji. Project Management Intern. Jul - Aug 2024, Adana.**
**Kıvanç Enerji. Production and Planning Intern. Jun - Jul 2024, Mersin.**
Energy sector work including solar plant site selection and materials planning.

**QNB Finansbank. Finance Intern. May - Jun 2022, Istanbul.**

**Freelance web development and design. 2025 - present.**
Client and product work listed under Selected Work below.

### 3.2 Selected work (case studies, each gets its own page)

**Mori Yaki (2026, in progress, delivery planned September 2026)**
Premium website for a Japanese robatayaki and sushi restaurant in Sarıyer, Istanbul, positioned as Istanbul's first Japanese ocakbaşı. Concept: fire and sea (robata charcoal grill plus handcrafted sushi).
- Stack: Next.js 15, Tailwind v4, Framer Motion, Lenis smooth scroll, next-intl (TR/EN), Sanity headless CMS (so the client edits content independently), Resend for forms.
- Scope: 8 routes, orchestrated intro loader (森焼 seal wipe), ember particle systems, mask reveals on headings, video hero with fallback, magnetic CTAs, sticky mobile reservation bar, JSON-LD Restaurant schema, TR default locale.
- Design system: locked token palette (sumi, washi, ember, sea), Fraunces display + Manrope body + Shippori Mincho kanji accents.
- Process: three iterative single-file HTML prototypes (V1 to V3) evolved into a full production CLAUDE.md brief and Next.js build. Benchmarked against Zuma, Roka, Nobu, Sexy Fish.
- WIP link: mori-yaki-arda-bruno-projects.vercel.app
- [VERIFY: get client (Ari) approval before publishing a named case study. Fallback if not approved yet: present anonymized as "Premium restaurant site, Istanbul" with no name, no link.]

**AI Style Mirror (2026)**
AI-powered men's style assistant targeting the Turkish market. Built as a Next.js PWA demo for investor testing.
- Two-layer architecture: an affiliate product catalog layer plus a recommendation engine layer.
- Full product brief (CLAUDE.md) authored by Arda covering architecture and build plan.
- Role: concept, product design, and full build. [VERIFY: live demo URL and whether partners/investors may be mentioned.]

**Şûh Atelier (2026)**
Website and digital presence for a handmade glass art brand by Çağla Kıran.
- Role: design and build of the brand's web presence. [VERIFY: live URL and final scope description.]

**Portfolio v1, "Convergence Triangle" (2025 - 2026)**
Arda's previous personal portfolio at ardanoyan.netlify.app. Editorial, quiet-luxury academic design built and iterated with AI tooling, later adapted for German admissions audiences. Present it briefly as a predecessor project; the new site supersedes it.

### 3.3 Research and academic projects

**IE 490 Introduction to Research: Robust optimization for radiotherapy planning (grade A-)**
Robust formulations for fluence map optimization in IMRT radiotherapy planning. Implemented Box, Budgeted (Bertsimas-Sim), and spatially-based uncertainty sets in Gurobi. Three robust formulations compared. Supervisor: Asst. Prof. Ayşenur Karagöz [VERIFY permission before naming the supervisor publicly].

**IE 477/478 Capstone with Hayat Finans: Customer income prediction ML pipeline**
End-to-end machine learning pipeline for customer income prediction for a digital bank, built in R with tidymodels. Six models benchmarked. [VERIFY: team size, Arda's exact role, and whether Hayat Finans may be named publicly.]

**IE 468 Pricing and Revenue Optimization**
Dynamic pricing case study on an n11.com wafer bar product, written up as a LaTeX report.

**IE 324 Simulation**
Discrete-event simulation of the FRESCO Distribution Center in Arena 14.5.

**IE 376 Production Planning**
Production planning and control coursework project. [VERIFY one-line description.]

### 3.4 Skills

- Optimization and data: Python, R (tidymodels), SQL, Gurobi, Arena, LaTeX. Exposure to the SCIP and Boscia solver ecosystem at ZIB.
- Web: Next.js (App Router), React, Tailwind CSS v4, Framer Motion, Lenis, Sanity, Resend, Vercel and Netlify deployment.
- Design: visual identity, art direction, motion design, UI design.
- Do NOT render skills as progress bars or percentage meters. Present them as grouped, plain lists or inline within project copy.

### 3.5 Creative lab (art)

Painting, sculpture, and visual design. This section is what makes the profile memorable; keep it to one strong, image-led section (a small curated grid plus one paragraph), not a full gallery in v1. Use placeholder frames until Arda supplies photos of works.

### 3.6 Education

- B.Sc. Industrial Engineering, Bilkent University, 2021 - 2026 (graduated 18 June 2026).
- Adana Science High School.
- Do NOT show GPA anywhere on the site.

### 3.7 Contact and links

- Email (primary public): ardakarasoglu@gmail.com
- University email (optional, admissions context): noyan.karasoglu@ug.bilkent.edu.tr
- LinkedIn: linkedin.com/in/ardanoyankarasoglu
- No GitHub link (no public profile). No phone number. No home address, ever.
- Downloadable CV as PDF (Arda supplies the file; link it from the About section and footer).

---

## 4. Site architecture

- `/` Home: hero (positioning thesis), selected work grid (4 items), research strip, short about + art teaser, contact.
- `/work/mori-yaki`
- `/work/ai-style-mirror`
- `/work/suh-atelier`
- `/work/convergence-triangle` (short page)
- `/research` Research and academic projects (IE 490 featured, then the rest as a compact list).
- `/art` Creative lab.
- `/about` Fuller bio, experience timeline, skills, languages, CV download, contact.
- 404 page in the same design language.

Case study page template: hero (title, year, role, stack), context, what was built, design and motion decisions, outcome or status, next/prev navigation.

Language: English only in v1. Structure the copy so a TR locale via next-intl can be added later without refactoring, but do not build i18n plumbing in v1.

---

## 5. Design direction

Arda's aesthetic: minimal, cinematic, understated. Editorial confidence over flashiness. The site itself is a work sample; a client should look at it and want the same quality.

- Propose a compact token system in Phase 0: 4 to 6 named colors, a display face plus a body face (a utility mono for data/labels optional), spacing scale, and one signature element. Wait for approval before building.
- Avoid the generic AI looks: cream background with terracotta accent, near-black with a single acid-green accent, and broadsheet hairline-rule layouts. The direction should feel like Arda, not like a template.
- Signature element candidate: an interactive or animated interpretation of the Convergence Triangle (three fields converging) used in the hero and as a recurring motif. Treat this as the one bold idea; keep everything else quiet.
- Typography carries the personality. Deliberate pairing, clear scale, generous whitespace.
- Motion: one orchestrated moment per view maximum. Subtle scroll reveals, restrained hover states. Full `prefers-reduced-motion` support in every component. Lenis for smooth scroll.
- Dark or light base is the designer's call in Phase 0, but it must feel cinematic and calm either way.
- Real content only. Where an asset is missing, use a clearly labeled placeholder block, never fake screenshots or invented imagery of client work.

---

## 6. Stack and conventions

- Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Lenis.
- Static content in typed TS/MDX data files (`/content`), one file per case study. No CMS in v1.
- Deployment: Vercel. Keep the repo clean for a later custom domain (e.g. ardanoyan.com).
- SEO: per-route metadata, OpenGraph images (generate a simple branded OG template), JSON-LD `Person` schema on the home page, sitemap, robots.
- Accessibility: semantic HTML, visible focus states, keyboard navigable, alt text everywhere.
- Performance budget: Lighthouse mobile 95+ on every route, LCP under 2.5s, images via `next/image`, fonts self-hosted with `next/font`.

---

## 7. Copy rules (hard constraints)

- NEVER use em dashes anywhere: not in copy, not in code comments, not in commit messages. Use commas, colons, parentheses, or period breaks instead.
- Tone: confident, specific, understated. No hype words ("passionate", "cutting-edge", "delve"). Short sentences. Concrete numbers where verified (50+ branches, 40% efficiency, 6 models, 3 robust formulations).
- Write from the reader's side: what was the problem, what was built, what changed.
- British or American English is fine; be consistent (default American).

---

## 8. Verify-before-publish checklist

Collect these from Arda before launch. Build with placeholders in the meantime:

1. IELTS score: 7.0 or 8.0 (or omit the number entirely).
2. Mori Yaki: client approval for a named public case study, or ship the anonymized fallback.
3. AI Style Mirror: live demo URL, and what can be said about investors/partners.
4. Şûh Atelier: live URL and final scope wording.
5. IE 490: permission to name the supervisor.
6. IE 477: team size, Arda's role, permission to name Hayat Finans.
7. ZIB: how the research topic may be described publicly.
8. Optional extra item: a Germany C&I solar market-entry concept (financial model, phased 3 to 30 MWp ramp) exists as private strategy work for Kıvanç Enerji. Only include if Arda explicitly approves; default is OFF.
9. Assets: project screenshots/recordings, photos of paintings and sculptures, CV PDF, headshot decision (default: no profile photo on the site).

---

## 9. Build plan

**Phase 0. Design proposal.** Read this file, then propose: token system (colors, type pairing, spacing), the signature Convergence Triangle treatment, and low-fi wireframes of Home and the case study template. STOP and wait for Arda's approval.

**Phase 1. Foundation.** Scaffold Next.js 15 + TS + Tailwind v4. Fonts, tokens, base layout, nav, footer, 404.

**Phase 2. Home.** Hero with signature element, selected work grid, research strip, about teaser, contact block.

**Phase 3. Case studies.** Template plus the four `/work` pages from the content files.

**Phase 4. Research, Art, About.** Remaining routes, experience timeline, skills, CV link.

**Phase 5. Motion pass.** Lenis, Framer Motion orchestration, reduced-motion audit on every component.

**Phase 6. Ship.** SEO, OG images, JSON-LD, sitemap, Lighthouse 95+ on all routes, deploy to Vercel, hand over the verify checklist status.

Quality gates before calling any phase done: builds cleanly, responsive from 360px up, keyboard navigable, no em dashes in rendered copy, no placeholder text left unlabeled.
