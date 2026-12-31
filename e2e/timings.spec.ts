import { expect, test } from "@playwright/test";

// The listing rules must distinguish maker claims from our runs and state what a run left out.
test("check who repeated a claim and what the RapidJSON run covered", async ({ page }) => {
  for (const path of ["/blog/how-a-pair-gets-listed", "/rules"]) {
    await page.goto(path);
    const text = await page.locator("main").innerText();
    expect.soft(text).toContain("30 December 2026, we had repeated 12 of the 22");
    expect.soft(text).toContain("“Its own maker” means we have not repeated the test");
  }

  await page.goto("/faster-than/rapidjson");
  const limit = page.locator("h3 + p").filter({ hasText: "twitter.json" });
  expect.soft(await limit.allInnerTexts()).toContainEqual(expect.stringContaining("did not test larger files"));
});
