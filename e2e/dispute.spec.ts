import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";
import { z } from "zod";

import { REPO_IS_PUBLIC, SUBJECTS } from "../src/lib/site.ts";

// Intent: the approved plan's one journey. A stranger looks up Blender, sees Baku with the lead the
// file gives, and starts a dispute with the row filled in. "The page works with scripts off."
// Without a public repository the dispute goes through the contact panel, and with scripts off by email.

const Row = z.object({ replaces: z.object({ name: z.string() }), before: z.number(), after: z.number(), job: z.string() });

const rows = z.object({ pairs: z.array(Row) }).parse(JSON.parse(readFileSync("data/list.json", "utf8"))).pairs;

const blender = Row.parse(rows.find(({ replaces }) => replaces.name === "Blender"));

const lead = `${(blender.before / blender.after).toFixed(1)}×`;

for (const scripts of [true, false]) {
  test.describe(scripts ? "with scripts" : "with scripts off", () => {
    test.use({ javaScriptEnabled: scripts });

    test("look up Blender, open it and dispute its row", async ({ page }) => {
      await page.goto("/");

      const entries = page.locator("details.entry");

      if (scripts) {
        await page.getByRole("searchbox", { name: "Look up what you use" }).fill("blend");
        await expect(entries).toHaveCount(1);
        await page.keyboard.press("Enter");
      } else {
        await expect(entries).toHaveCount(rows.length);
        await entries.filter({ hasText: "Blender" }).first().locator("summary").click();
      }

      const entry = page.locator("details.entry[open]");

      await expect(entry.getByText(lead)).toBeVisible();
      await expect(entry.getByText(blender.job)).toBeVisible();
      await entry.getByRole("link", { name: "Dispute this row" }).click();

      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Faster alternative to Blender");

      if (!REPO_IS_PUBLIC) {
        const write = page.getByRole("link", { name: "Write the dispute" });

        if (!(await write.isVisible())) await page.locator("summary", { hasText: "Dispute this row" }).click();

        if (!scripts) {
          const email = new URL((await write.getAttribute("href")) ?? "");

          expect(email.protocol).toBe("mailto:");
          expect(email.searchParams.get("body")).toContain(`Lead: ${lead}`);
          expect(email.searchParams.get("body")).toContain(blender.job);

          return;
        }

        await write.click();

        const panel = page.getByRole("dialog", { name: "Write to us" });

        await expect(panel.getByRole("radio", { name: SUBJECTS.dispute })).toBeChecked();

        const message = await panel.getByRole("textbox", { name: "Your message" }).inputValue();

        expect(message).toContain(`Lead: ${lead}`);
        expect(message).toContain(blender.job);

        return;
      }

      const problem = page.getByRole("textbox", { name: "What is wrong with it" });

      if (!(await problem.isVisible())) await page.locator("summary", { hasText: "Dispute this row" }).click();
      await problem.fill("The two sides did not save the same file.");

      // GitHub is not ours to test: the journey ends at the address it is asked for.
      await page.route("https://github.com/**", (route) => route.fulfill({ body: "GitHub" }));
      await page.getByRole("button", { name: "Continue on GitHub" }).click();
      await page.waitForURL("https://github.com/**");

      const asked = new URL(page.url());

      expect(asked.pathname).toBe("/Vhailors/fasteralternatives/issues/new");
      expect(asked.searchParams.get("template")).toBe("dispute.yml");
      expect(asked.searchParams.get("problem")).toBe("The two sides did not save the same file.");
      expect(asked.searchParams.get("row")).toContain(`Lead: ${lead}`);
      expect(asked.searchParams.get("row")).toContain(blender.job);
    });
  });
}
