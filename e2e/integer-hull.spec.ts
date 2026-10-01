/*
  The Integer Hull room against the brief's acceptance list (section 11):
  scrubbing to the end shows "Integer hull" and "Gap 0.0%"; click cuts;
  Escape returns; reduced motion opens on the final state. Plus keyboard,
  New block and a clean console. WebGL-off is in integer-hull-nogl.spec.ts.
*/

import { expect, test, type Page } from "@playwright/test";

const ROOM = "/pieces/integer-hull";

const readout = (page: Page) => page.locator("[aria-live=polite]");
const range = (page: Page) => page.getByRole("slider", { name: /Solver progress/ });
const canvas = (page: Page) => page.locator("[data-room] canvas");

async function openRoom(page: Page) {
  await page.goto(ROOM);
  await expect(canvas(page)).toBeVisible();
}

test.describe("Integer Hull room", () => {
  test("scrubbing to the end shows Integer hull and Gap 0.0%", async ({ page }) => {
    await openRoom(page);
    await range(page).focus();
    await page.keyboard.press("End");
    await expect(readout(page)).toContainText("Integer hull");
    await expect(readout(page)).toContainText("Gap 0.0%");
    await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
  });

  test("the timeline steps with the arrow keys and pauses autoplay", async ({ page }) => {
    await openRoom(page);
    await range(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(readout(page)).toContainText("Cut 1 of");
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(readout(page)).toContainText("Cut 2 of");
    await page.keyboard.press("Home");
    await expect(readout(page)).toContainText("Relaxation");
  });

  test("a click on the stone makes the next cut and pauses autoplay", async ({ page }) => {
    await openRoom(page);
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(readout(page)).toContainText("Cut 0 of");
    const box = (await canvas(page).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.48);
    /* the body swaps after the 700 ms mark and 220 ms hold */
    await expect(readout(page)).toContainText("Cut 1 of", { timeout: 3000 });
    await page.waitForTimeout(2500);
    await expect(readout(page)).toContainText("Cut 1 of");
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  });

  test("a drag turns the stone without cutting", async ({ page }) => {
    await openRoom(page);
    await page.getByRole("button", { name: "Pause" }).click();
    const box = (await canvas(page).boundingBox())!;
    const y = box.y + box.height * 0.48;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, y + 20, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(1500);
    await expect(readout(page)).toContainText("Cut 0 of");
  });

  test("New block loads the next preset", async ({ page }) => {
    await openRoom(page);
    const before = await readout(page).textContent();
    await page.getByRole("button", { name: "New block" }).click();
    await expect(readout(page)).not.toHaveText(before!);
    await expect(readout(page)).toContainText("Relaxation");
  });

  test("Escape returns to the pieces on the wall", async ({ page }) => {
    await openRoom(page);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/#pieces$/);
    await expect(page.locator("#pieces")).toBeVisible();
    await expect(canvas(page)).toHaveCount(0);
  });

  test("Steps as text lists every step", async ({ page }) => {
    await openRoom(page);
    await page.getByText("Steps as text").click();
    const items = page.locator("details ol li");
    const total = Number((await range(page).getAttribute("max"))!);
    await expect(items).toHaveCount(total + 1);
    await expect(items.last()).toContainText("integer hull");
  });

  test("the stage takes the keyboard: Enter cuts, arrows turn", async ({ page }) => {
    await openRoom(page);
    await page.getByRole("button", { name: "Pause" }).click();
    const stage = page.locator('[data-room] [role="img"][tabindex="0"]');
    await expect(stage).toHaveAttribute("aria-describedby", "hull-keys");
    await stage.focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(readout(page)).toContainText("Cut 1 of", { timeout: 3000 });
  });

  test("a right-click does not cut", async ({ page }) => {
    await openRoom(page);
    await page.getByRole("button", { name: "Pause" }).click();
    const box = (await canvas(page).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.48, { button: "right" });
    await page.waitForTimeout(1500);
    await expect(readout(page)).toContainText("Cut 0 of");
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`"Solved" sits under the solve tick at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openRoom(page);
      const tick = (await page.locator("[data-room] [data-solve]").boundingBox())!;
      const solved = (await page.locator('span[aria-hidden="true"]:text-is("Solved")').boundingBox())!;
      const relax = (await page.locator('div[aria-hidden="true"] > span:text-is("Relaxation")').boundingBox())!;
      expect(Math.abs(solved.x + solved.width / 2 - (tick.x + tick.width / 2))).toBeLessThan(1.5);
      expect(solved.x).toBeGreaterThan(relax.x + relax.width);
    });
  }

  test("a lost GPU context shows the still without the no-WebGL note, then recovers", async ({ page }) => {
    await openRoom(page);
    const host = page.locator("[data-room] canvas").locator("..");
    await expect(host).toHaveAttribute("data-live", "");
    await page.evaluate(() => {
      const gl = document.querySelector<HTMLCanvasElement>("[data-room] canvas")!.getContext("webgl2")!;
      const ext = gl.getExtension("WEBGL_lose_context")!;
      (window as unknown as { __lose: WEBGL_lose_context }).__lose = ext;
      ext.loseContext();
    });
    await expect(host).not.toHaveAttribute("data-live", "");
    await expect(page.getByText("This piece needs WebGL")).toHaveCount(0);
    await page.evaluate(() => (window as unknown as { __lose: WEBGL_lose_context }).__lose.restoreContext());
    await expect(host).toHaveAttribute("data-live", "");
  });

  test("the readout is announced whole, and the steps list can take focus", async ({ page }) => {
    await openRoom(page);
    await expect(readout(page)).toHaveAttribute("aria-atomic", "true");
    await page.getByText("Steps as text").click();
    await expect(page.getByRole("list", { name: "Steps" })).toHaveAttribute("tabindex", "0");
  });

  test("the room logs no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await openRoom(page);
    await page.waitForTimeout(4000);
    expect(errors).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("opens on the final integer hull and does not autoplay", async ({ page }) => {
    await openRoom(page);
    await expect(readout(page)).toContainText("Integer hull");
    const total = await range(page).getAttribute("max");
    await expect(readout(page)).toContainText(`Cut ${total} of ${total}`);
    await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
  });

  test("Play paces the steps instead of running them all at once", async ({ page }) => {
    await openRoom(page);
    await range(page).focus();
    await page.keyboard.press("Home");
    await page.getByRole("button", { name: "Play" }).click();
    await page.waitForTimeout(400);
    await expect(readout(page)).toContainText(/Cut [01] of/);
  });

  test("steps change instantly", async ({ page }) => {
    await openRoom(page);
    await range(page).focus();
    await page.keyboard.press("Home");
    await expect(readout(page)).toContainText("Relaxation");
    const box = (await canvas(page).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.48);
    await expect(readout(page)).toContainText("Cut 1 of", { timeout: 300 });
  });
});
