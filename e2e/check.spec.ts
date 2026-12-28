import { expect, test } from "@playwright/test";

// Project check: paste a manifest, match whole names only and keep the text in the browser.
test("paste a project file without sending it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/check");
  const file = JSON.stringify({ devDependencies: { eslint: "^10.17.0", "eslint-config-x": "latest", "react-dom": "^19.2.0" } });
  const sent: string[] = [];
  page.on("request", request => {
    const payload = [request.url(), request.postData(), JSON.stringify(request.headers())].join(" ");

    if (payload.includes("eslint-config-x")) sent.push(request.method());
  });
  await page.evaluate(text => navigator.clipboard.writeText(text), file);
  const editor = page.getByLabel("Your file");
  await editor.selectText();
  await editor.press("ControlOrMeta+v");
  await expect(page.locator("mark")).toHaveText(["eslint"]);
  await expect(page.getByRole("status")).toContainText("3 packages");
  await expect(page.locator(".matches summary b")).toHaveText(["ESLint → Oxlint"]);
  await expect(page.getByText("Know before you switch:")).toBeVisible();
  await page.getByRole("button", { name: "Hand this to your coding agent" }).click();
  await expect(page.getByText(/Read https:.*data\.json/)).toBeVisible();
  expect(sent).toEqual([]);
});
