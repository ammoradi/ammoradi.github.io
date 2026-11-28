import { expect, test } from "@playwright/test";

test.describe("Résumé section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#resume");
  });

  test("offers both view tabs", async ({ page }) => {
    const tabs = page.getByRole("tablist", { name: "Résumé view" });
    await expect(tabs.getByRole("tab", { name: "Cyrus Cylinder" })).toBeVisible();
    await expect(tabs.getByRole("tab", { name: "PDF preview" })).toBeVisible();
  });

  test("selects the default view for the viewport", async ({ page, isMobile }) => {
    const selected = page.getByRole("tab", { selected: true });
    await expect(selected).toHaveAccessibleName(isMobile ? "PDF preview" : "Cyrus Cylinder");
  });

  test("displays the Cyrus Cylinder when selected", async ({ page }) => {
    await page.getByRole("tab", { name: "Cyrus Cylinder" }).click();
    const cylinder = page.getByRole("tabpanel", { name: "Cyrus Cylinder" })
      .getByRole("slider", { name: "Roll the résumé cylinder" });
    await expect(cylinder).toBeInViewport();
    await expect(cylinder.getByRole("status")).toBeHidden();
  });

  test("displays the PDF preview when selected", async ({ page }) => {
    await page.getByRole("tab", { name: "PDF preview" }).click();
    const preview = page.getByRole("tabpanel", { name: "PDF preview" })
      .getByRole("img", { name: "Preview of Amir Mohammad Moradi's resume" });
    await expect(preview).toBeInViewport();
    await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  });

  test("downloads a PDF file", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("link", { name: "Download PDF" }).click();
    const download = await downloadPromise;
    expect(await download.failure()).toBeNull();
    const response = await page.request.get(download.url());
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });
});
