import { defineConfig } from "@playwright/test";

const PORT = 3132;

/** Set SITE to run the journey against a site that is already up, such as a preview. */
const site = process.env.SITE;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: true,
  retries: 0,
  reporter: "line",
  use: { baseURL: site ?? `http://localhost:${PORT}` },
  // The journey runs against the built site, because that is what a visitor gets.
  webServer: site ? undefined : { command: `pnpm build && pnpm exec next start --port ${PORT}`, url: `http://localhost:${PORT}`, timeout: 180_000, reuseExistingServer: false },
});
