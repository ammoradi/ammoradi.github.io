import { expect, test, type Page } from "@playwright/test";

async function openNavigation(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
  }
  return page.getByRole("navigation", { name: "Primary navigation" });
}

test.describe("Theme selection", () => {
  const trigger = (page: Page) => page.getByRole("button", { name: /^Color theme:/ });

  async function chooseTheme(page: Page, preference: string) {
    await trigger(page).click();
    await page.getByRole("menuitemradio", { name: preference, exact: true }).click();
  }

  for (const { preference, deviceScheme, applied } of [
    { preference: "Dark", deviceScheme: "light", applied: "dark" },
    { preference: "Light", deviceScheme: "dark", applied: "light" },
  ] as const) {
    test(`${preference} overrides the device appearance and survives reload`, async ({ page, isMobile }) => {
      await page.emulateMedia({ colorScheme: deviceScheme });
      await page.goto("/");
      await openNavigation(page, isMobile);
      await chooseTheme(page, preference);
      await expect(page.locator("html")).toHaveAttribute("data-theme", applied);

      await page.reload();
      await openNavigation(page, isMobile);
      await expect(trigger(page)).toHaveAccessibleName(`Color theme: ${preference}`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", applied);
    });
  }

  test("System survives reload and follows changes to device appearance", async ({ page, isMobile }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await openNavigation(page, isMobile);

    // Start with an explicit choice so selecting System exercises the switch.
    await chooseTheme(page, "Dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await chooseTheme(page, "System");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.reload();
    await openNavigation(page, isMobile);
    await expect(trigger(page)).toHaveAccessibleName("Color theme: System");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
