/*
  Publish audit: what a production build may show (brief sections 1 and 11).
  - Facts: no "confirm" fact renders. Every prerendered page is scanned for
    each such fact's value and its audit strings.
  - Studies: no study renders unless it is done, and with none done there is
    no Studies section and no nav link to it.
  - Brief 11: no ardakarasoglu@gmail.com, no phone number and no GPA anywhere
    in the build output; no placeholder ("[YOUR PART]", "[CONFIRM]"); no em
    dash, banned phrase or exclamation mark in visible text; no broken formula.
  - The CV PDF: it must be the file scripts/cv-pdf.mjs printed (its hash is
    in scripts/cv-pdf.json) and it must still match the built /cv page.
  - The portrait: production waits for Arda's photo (brief 14.1).
  Run after `next build`:
    npm run audit:publish
  Exits 1 and lists every leak.
*/

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { facts } from "../src/content/facts.ts";
import { studies } from "../src/content/studies.ts";

const APP = new URL("../.next/server/app", import.meta.url).pathname;
const PDF = new URL("../public/Karasoglu_Arda_CV.pdf", import.meta.url).pathname;
const PDF_RECORD = new URL("cv-pdf.json", import.meta.url).pathname;

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/* visible text only: drop scripts (the RSC payload repeats the props), styles, KaTeX's
   LaTeX source annotations, and tags; decode entities */
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<annotation[\s\S]*?<\/annotation>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(parseInt(e.slice(1).replace(/^x/i, "0x"))) : (entities[e] ?? m),
    )
    .replace(/\s+/g, " ");

/* numbers match whole: "14.6" must not hit an SVG coordinate like 14.6984 */
function finder(needle) {
  if (!/^[\d.,%]+$/.test(needle)) return (hay) => hay.includes(needle);
  const re = new RegExp(`(?<![\\d.,])${needle.replace(/[.,%]/g, (c) => `\\${c}`)}(?![\\d])`);
  return (hay) => re.test(hay);
}

const files = pages(APP);
const rel = (file) => file.slice(APP.length + 1);
const leaks = [];

/* facts awaiting sign-off */
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const visible = text(raw);
  for (const [key, f] of Object.entries(facts)) {
    if (f.status !== "confirm") continue;
    for (const needle of [f.value, ...(f.audit ?? [])]) {
      const found = finder(needle);
      if (found(visible)) leaks.push(`${rel(file)}: ${key} via "${needle}" (visible)`);
      else if (found(raw)) leaks.push(`${rel(file)}: ${key} via "${needle}" (in the page payload)`);
    }
  }
}

/* studies: only done ones, and no section or link while there are none */
const done = studies.filter((s) => s.status === "done");
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  for (const s of studies.filter((s) => s.status !== "done")) {
    if (text(raw).includes(s.title)) leaks.push(`${rel(file)}: study ${s.code} "${s.title}" is ${s.status}`);
  }
  if (!done.length && /id="studies"|href="\/#studies"/.test(raw)) leaks.push(`${rel(file)}: Studies section or link with no study done`);
}

/* brief 11 and the copy rules, on the markup and the payload as well as the visible text */
const forbidden = [
  ["the private email", /ardakarasoglu@gmail\.com/i, "raw"],
  ["a phone number", /\+\d{2}[\s\d]{6,}\d/, "both"],
  ["a GPA", /\bC?GPA\b|\b\d\.\d{2}\s*\/\s*4(?:\.0{1,2})?\b/, "both"],
  ["a placeholder", /\[(?:CONFIRM|[A-Z][A-Z ]*[A-Z])\]/, "both"],
  ["a broken formula", /class="katex-error"/, "raw"],
  ["an em dash", /—/, "visible"],
  ["a banned phrase", /passionate|\bleverag|cutting[- ]edge|seamless|\bwhere \w+ meets \w+|\bwho loves\b/i, "visible"],
  ["an exclamation mark", /!/, "visible"],
  ["no portrait yet (brief 14.1)", /data-portrait="missing"/, "raw"],
];
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const visible = text(raw);
  for (const [what, re, where] of forbidden) {
    const m = (where !== "raw" && visible.match(re)) || (where !== "visible" && raw.match(re));
    if (m) leaks.push(`${rel(file)}: ${what} ("${m[0]}")`);
  }
}

/* the CV PDF: printed by scripts/cv-pdf.mjs, and from the /cv page as built now */
const squash = (s) => s.replace(/\s+/g, "");
if (!existsSync(PDF_RECORD)) {
  leaks.push("public/Karasoglu_Arda_CV.pdf: no scripts/cv-pdf.json, so it was not printed by npm run cv:pdf");
} else {
  const record = JSON.parse(readFileSync(PDF_RECORD, "utf8"));
  const hash = createHash("sha256").update(readFileSync(PDF)).digest("hex");
  if (hash !== record.sha256) leaks.push("public/Karasoglu_Arda_CV.pdf: not the file npm run cv:pdf printed");
  const cv = readFileSync(join(APP, "cv.html"), "utf8").match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
  if (squash(text(cv)) !== squash(record.text)) {
    leaks.push("public/Karasoglu_Arda_CV.pdf: out of date with the /cv page; run npm run cv:pdf");
  }
}

console.log(`publish audit: ${files.length} pages, ${done.length} of ${studies.length} studies done`);
console.log(`facts audit: ${files.length} pages, ${Object.values(facts).filter((f) => f.status === "confirm").length} facts awaiting sign-off`);
if (leaks.length) {
  console.log(leaks.map((l) => `  LEAK ${l}`).join("\n"));
  process.exit(1);
}
console.log("  no leaks");
