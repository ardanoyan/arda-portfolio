import { defineConfig } from "@playwright/test";

/* End-to-end checks (brief sections 11 and 12). Uses the installed Google
   Chrome, so no browser download; reuses a running dev server on :3000.
   `npm run e2e:planned` runs against `npm run dev:planned` instead, where the
   planned studies preview (NEXT_PUBLIC_SHOW_PLANNED=1). */
const planned = process.env.E2E_PLANNED === "1";
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:3000",
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: planned ? "npm run dev:planned" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
