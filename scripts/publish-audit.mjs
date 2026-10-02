/*
  Publish audit: what a production build may show (brief sections 1 and 11).
  - Facts: no "confirm" fact renders. Every prerendered page is scanned for
    each such fact's value and its audit strings.
  - Studies: no study renders unless it is done, and with none done there is
    no Studies section and no nav link to it.
  Run after `next build`:
    npm run audit:publish
  Exits 1 and lists every leak.
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { facts } from "../src/content/facts.ts";
import { studies } from "../src/content/studies.ts";

const APP = new URL("../.next/server/app", import.meta.url).pathname;

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

/* visible text only: drop scripts (the RSC payload repeats the props) and tags */
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");

/* numbers match whole: "14.6" must not hit an SVG coordinate like 14.6984 */
function finder(needle) {
  if (!/^[\d.,%]+$/.test(needle)) return (hay) => hay.includes(needle);
  const re = new RegExp(`(?<![\\d.,])${needle.replace(/[.,%]/g, (c) => `\\${c}`)}(?![\\d])`);
  return (hay) => re.test(hay);
}

const files = pages(APP);
const leaks = [];
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const visible = text(raw);
  for (const [key, f] of Object.entries(facts)) {
    if (f.status !== "confirm") continue;
    for (const needle of [f.value, ...(f.audit ?? [])]) {
      const found = finder(needle);
      if (found(visible)) leaks.push(`${file.slice(APP.length + 1)}: ${key} via "${needle}" (visible)`);
      else if (found(raw)) leaks.push(`${file.slice(APP.length + 1)}: ${key} via "${needle}" (in the page payload)`);
    }
  }
}

/* studies: only done ones, and no section or link while there are none */
const done = studies.filter((s) => s.status === "done");
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const name = file.slice(APP.length + 1);
  for (const s of studies.filter((s) => s.status !== "done")) {
    if (text(raw).includes(s.title)) leaks.push(`${name}: study ${s.code} "${s.title}" is ${s.status}`);
  }
  if (!done.length && /id="studies"|href="\/#studies"/.test(raw)) leaks.push(`${name}: Studies section or link with no study done`);
}

console.log(`publish audit: ${files.length} pages, ${done.length} of ${studies.length} studies done`);
console.log(`facts audit: ${files.length} pages, ${Object.values(facts).filter((f) => f.status === "confirm").length} facts awaiting sign-off`);
if (leaks.length) {
  console.log(leaks.map((l) => `  LEAK ${l}`).join("\n"));
  process.exit(1);
}
console.log("  no leaks");
