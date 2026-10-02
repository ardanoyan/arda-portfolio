/*
  Prints /cv to public/Karasoglu_Arda_CV.pdf (brief 5 and 7.8), so the PDF
  says exactly what the page says, with the same facts gate.

  Run it against a production server, never `next dev`:
    npm run build && npx next start -p 3100     (in another terminal)
    npm run cv:pdf

  It refuses a page that shows [CONFIRM] or a placeholder such as [YOUR PART]
  (that is a development build), a phone number or a GPA. It writes nothing
  unless the CV fits one A4 page. Site links in the PDF point at the site's
  own address (src/lib/site.ts), never at the local server. Next to the PDF it
  records scripts/cv-pdf.json (the PDF's hash and the /cv text it printed), so
  the publish audit can tell a PDF printed here, and still current, from any
  other file.

  Layout checks against `next dev`: CV_ALLOW_DEV=1 CV_OUT=<scratch path>.
*/

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { siteUrl } from "../src/lib/site.ts";

const base = process.env.CV_BASE ?? "http://localhost:3100";
const allowDev = process.env.CV_ALLOW_DEV === "1";
const publicPdf = new URL("../public/Karasoglu_Arda_CV.pdf", import.meta.url).pathname;
const out = process.env.CV_OUT ?? publicPdf;
const record = new URL("cv-pdf.json", import.meta.url).pathname;

if (allowDev && out === publicPdf) {
  console.error("cv-pdf: CV_ALLOW_DEV is for layout checks; set CV_OUT to a scratch path");
  process.exit(1);
}
if (!allowDev && /localhost|127\.0\.0\.1/.test(siteUrl)) {
  console.error(`cv-pdf: site links would point at ${siteUrl}; set NEXT_PUBLIC_SITE_URL`);
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const res = await page.goto(`${base}/cv`, { waitUntil: "networkidle" });
  if (!res?.ok()) throw new Error(`GET ${base}/cv answered ${res?.status()}`);
  await page.evaluate(() => document.fonts.ready);

  const text = await page.innerText("main");
  if (!allowDev && /\[CONFIRM\]|\[[A-Z][A-Z ]+[\]:]/.test(text)) {
    throw new Error("this page shows [CONFIRM] or a placeholder: run against a production build");
  }
  if (/\+\d{2}[\s\d]{6,}\d|\bC?GPA\b/.test(text)) throw new Error("phone number or GPA on the CV page");

  /* site links point at the site, not at the server this was printed from */
  await page.evaluate((origin) => {
    for (const a of document.querySelectorAll('a[href^="/"]')) {
      a.setAttribute("href", new URL(a.getAttribute("href"), origin).href);
    }
  }, siteUrl);

  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true, printBackground: false, tagged: true });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
  if (pages !== 1) throw new Error(`the CV must fit on one A4 page, not ${pages}`);
  if (/localhost|127\.0\.0\.1/.test(pdf.toString("latin1"))) throw new Error("a link in the PDF points at a local server");

  writeFileSync(out, pdf);
  if (out === publicPdf) {
    const sha256 = createHash("sha256").update(pdf).digest("hex");
    writeFileSync(record, `${JSON.stringify({ sha256, site: siteUrl, text }, null, 2)}\n`);
  }
  console.log(`${out}: 1 page, ${Math.round(pdf.length / 1024)} KB`);
} catch (e) {
  console.error(`cv-pdf: ${e.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
