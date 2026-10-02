/*
  Regenerates the Integer Hull plate still (brief 8.10): the final integer
  hull with the ghost and vertex dots, UI hidden, 760x646 at 1x, transparent
  so it sits on the plate's and the room's own gradient. next/image serves
  it as AVIF and WebP.

  The room renders at 1059x900 (the camera's 24 degree field of view sets the
  stone's size by height) and the still is the centre 760x646 crop. The room
  shows it at 646/900 of the stage height, centred, so it lies exactly under
  the live stone.

  1x on purpose: WebGL draws the ghost and the lattice one device pixel wide,
  so a 2x still shrunk onto the ~390px plate loses them (brief 8.10 asks for
  them visible).

  Needs the dev server on :3000 and Google Chrome.
    node scripts/integer-hull-still.mjs
*/

import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../src/assets/integer-hull-still.png", import.meta.url));
const VIEW = { width: 1059, height: 900 };
const STILL = { width: 760, height: 646 };

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: VIEW.width, height: VIEW.height },
  deviceScaleFactor: 1,
  /* reduced motion opens the room on the final state, with no turntable */
  reducedMotion: "reduce",
});
await page.goto("http://localhost:3000/pieces/integer-hull");
await page.locator("[data-room] canvas").waitFor();
await page.addStyleTag({
  content: `
    html, body, [data-room] { background: transparent !important; }
    [data-room] > :not(:first-child), [data-room] img { visibility: hidden !important; }
    nextjs-portal { display: none !important; }
  `,
});
/* let the stone settle on its first frames */
await page.waitForTimeout(800);
await page.screenshot({
  path: OUT,
  omitBackground: true,
  clip: {
    x: (VIEW.width - STILL.width) / 2,
    y: (VIEW.height - STILL.height) / 2,
    width: STILL.width,
    height: STILL.height,
  },
});
await browser.close();
console.log(`wrote ${OUT}`);
