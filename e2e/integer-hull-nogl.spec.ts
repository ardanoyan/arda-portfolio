/* Brief 8.9 and 11: with WebGL off, the room shows the still, never a blank room.
   Launch flags force a fresh browser, so this case lives in its own file. */

import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } });

test("without WebGL the room shows the still, the wall label and a one-line note", async ({ page }) => {
  await page.goto("/pieces/integer-hull");
  await expect(page.getByText("This piece needs WebGL")).toBeVisible();
  await expect(page.locator("[data-room] img")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Integer Hull" })).toBeVisible();
  await expect(page.locator("[aria-live=polite]")).toContainText("Integer hull");
  await expect(page.locator("[data-room] canvas")).toHaveCount(0);
  await expect(page.getByRole("slider")).toHaveCount(0);
});
