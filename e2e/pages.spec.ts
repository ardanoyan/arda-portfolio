import { expect, test } from "@playwright/test";

/*
  Phase 4 routes (brief 5, 6.2, 7.8, 7.9 and 11): every wall page loads clean
  and fits a 360px screen, the 404 is "Infeasible", old routes redirect,
  /studio is off, the CV and its PDF, case navigation, sitemap, share images.
*/

const cases = [
  "/work/robust-radiotherapy-scheduling",
  "/work/income-prediction-digital-bank",
  "/work/branch-reporting-sql",
  "/work/pvhane",
];
const wall = ["/", ...cases, "/cv", "/colophon"];

for (const route of wall) {
  test(`${route} loads with no console errors and no sideways scroll at 360px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 780 });
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("an unknown page is Infeasible, inside the wall, with a way home", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Infeasible" })).toBeVisible();
  await expect(page.getByText("No point satisfies all of these constraints.")).toBeVisible();
  await expect(page.getByRole("img", { name: /three straight lines/i })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await page.getByRole("link", { name: /back to the home page/i }).click();
  await expect(page).toHaveURL("/");
});

test("an unknown case and the disabled studio are full 404 pages from the server", async ({ request }) => {
  for (const route of ["/work/nope", "/studio"]) {
    const res = await request.get(route);
    expect(res.status(), route).toBe(404);
    expect(await res.text(), route).toContain("Infeasible");
  }
});

test("old routes redirect permanently (brief 5)", async ({ request, baseURL }) => {
  const moves = [
    ["/work", "/#work"],
    ["/research", "/work/robust-radiotherapy-scheduling"],
    ["/about", "/"],
  ];
  for (const [from, to] of moves) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    const where = new URL(res.headers().location, baseURL);
    expect(where.pathname + where.hash, from).toBe(to);
  }
});

test("a case page: maths for screen readers, then on to the next case and back to the work", async ({ page }) => {
  await page.goto(cases[0]);
  await expect(page.getByRole("heading", { level: 1, name: "Robust radiotherapy scheduling" })).toBeVisible();
  expect(await page.locator(".katex math").count()).toBeGreaterThan(5);
  expect(await page.locator(".katex-error").count()).toBe(0);
  await page.getByRole("link", { name: /next case/i }).click();
  await expect(page).toHaveURL(cases[1]);
  await page.getByRole("link", { name: /selected work/i }).click();
  await expect(page).toHaveURL(/\/#work$/);
});

test("the CV page links its PDF, shows no phone or GPA, and prints on one A4 page", async ({ page, request }) => {
  await page.goto("/cv");
  const href = await page.getByRole("link", { name: /download pdf/i }).getAttribute("href");
  expect(href).toBe("/Karasoglu_Arda_CV.pdf");
  const pdf = await request.get(href!);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  await expect(page.locator("main")).not.toContainText(/\+\d{2}\s?\d|C?GPA/);

  await page.emulateMedia({ media: "print" });
  const printed = await page.pdf({ format: "A4", preferCSSPageSize: true });
  expect(printed.toString("latin1").match(/\/Type\s*\/Page(?!s)/g)).toHaveLength(1);
});

test("the sitemap lists every public route and no hidden one", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const route of [...cases, "/pieces/integer-hull", "/cv", "/colophon"]) expect(xml).toContain(`${route}<`);
  expect(xml).not.toContain("/studio");
});

test("home, a case and the room each have a share image", async ({ page, request }) => {
  for (const route of ["/", cases[0], "/pieces/integer-hull"]) {
    await page.goto(route);
    const src = await page.locator('meta[property="og:image"]').getAttribute("content");
    const res = await request.get(new URL(src!).pathname + new URL(src!).search);
    expect(res.status(), route).toBe(200);
    expect(res.headers()["content-type"], route).toBe("image/png");
  }
});
