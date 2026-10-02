/*
  Studies (brief 7.3a and the section 11 check). Without the preview flag no
  study is done, so the section and its nav link must not exist. With
  `npm run e2e:planned` (server: `npm run dev:planned`) the twelve planned
  plates preview: sketches labelled and drawn, drawers that swipe at 390px
  without page overflow and take focus only while they overflow, and still
  frames under reduced motion.
*/

import { expect, test } from "@playwright/test";

const planned = process.env.E2E_PLANNED === "1";

test.describe("without the preview flag", () => {
  test.skip(planned, "the server shows planned studies");

  test("there is no Studies section and no Studies link", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#about, main").first()).toBeVisible();
    await expect(page.locator("#studies")).toHaveCount(0);
    await expect(page.locator('header a[href="/#studies"]')).toHaveCount(0);
  });
});

test.describe("planned preview", () => {
  test.skip(!planned, "run with npm run e2e:planned");

  test("twelve plates, each sketch labelled and drawn", async ({ page }) => {
    await page.goto("/#studies");
    const canvases = page.locator("#studies canvas");
    await expect(canvases).toHaveCount(12);
    for (const c of await canvases.all()) {
      await expect(c).toHaveAttribute("role", "img");
      await expect(c).toHaveAttribute("aria-label", /^Sketch: /);
    }
    await expect(page.locator('header a[href="/#studies"]')).toHaveCount(1);
    await expect(page.getByText("Planned", { exact: false }).first()).toBeVisible();
  });

  test("at 1440px every plate in a group is as tall as its neighbours, and drawers take no tab stop", async ({ page }) => {
    await page.goto("/#studies");
    for (const group of await page.locator("#studies section").all()) {
      const heights = await group.locator("article > div:first-child").evaluateAll((els) =>
        els.map((e) => Math.round(e.getBoundingClientRect().height)),
      );
      expect(new Set(heights).size).toBe(1);
    }
    await expect(page.locator('#studies [role="region"]')).toHaveCount(0);
  });

  test("at 390px each group swipes one card at a time, with no page overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#studies");
    const drawer = page.getByRole("region", { name: "Transport, scrolls sideways" });
    await expect(drawer).toHaveAttribute("tabindex", "0");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    /* a partial swipe snaps to the next card: one card plus the gap */
    const step = await drawer.evaluate((d) => {
      const [a, b] = [...d.children] as HTMLElement[];
      return Math.round(b.offsetLeft - a.offsetLeft);
    });
    await drawer.evaluate((d) => d.scrollBy({ left: d.clientWidth * 0.6, behavior: "instant" }));
    await expect.poll(() => drawer.evaluate((d) => Math.round(d.scrollLeft))).toBe(step);
    await expect(page.getByText("4 studies · swipe")).toBeVisible();
  });
});

test.describe("planned preview, reduced motion", () => {
  test.skip(!planned, "run with npm run e2e:planned");
  test.use({ reducedMotion: "reduce" });

  test("plates hold their still frame", async ({ page }) => {
    await page.goto("/#studies");
    const plate = page.locator("#studies canvas").first();
    await plate.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const a = await plate.screenshot();
    await page.waitForTimeout(1200);
    const b = await plate.screenshot();
    expect(Buffer.compare(a, b)).toBe(0);
  });
});
