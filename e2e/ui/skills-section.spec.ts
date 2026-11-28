import { expect, test } from "@playwright/test";

test.describe("Skills section", () => {
  test("shows the technical and soft skills", async ({ page }) => {
    await page.goto("/#skills");
    const skills = page.getByRole("region", { name: "The tools & skills behind the outcomes." });
    for (const heading of ["Languages & frameworks", "Quality engineering", "Architecture & APIs", "Tooling & cloud", "Product & interface", "How I work."]) {
      await expect(skills.getByRole("heading", { name: heading })).toBeVisible();
    }
    await expect(skills.getByText("Technical leadership", { exact: true })).toBeVisible();
  });
});
