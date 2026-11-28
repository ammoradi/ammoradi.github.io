import { expect, test, type Page } from "@playwright/test";

async function openNavigation(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
  }
  return page.getByRole("navigation", { name: "Primary navigation" });
}

test.describe("Section navigation", () => {
  const destinations = [
    { link: "Tools & Skills", hash: "skills", heading: "The tools & skills behind the outcomes.", ratio: 0.5 },
    { link: "Resume", hash: "resume", heading: "The story so far.", ratio: 0.5 },
    { link: "Contact", hash: "contact", heading: "Let’s talk on LinkedIn.", ratio: 1 },
    { link: "Impact", hash: "top", heading: "Interfaces built to stay on forever.", ratio: 1, mobileRatio: 0.5 },
  ];

  for (const { link, hash, heading, ratio, mobileRatio } of destinations) {
    test(`${link} brings its heading into view`, async ({ page, isMobile }) => {
      await page.goto("/");
      if (hash === "top") {
        await page.getByRole("heading", { name: "Let’s talk on LinkedIn." }).scrollIntoViewIfNeeded();
      }
      const navigation = await openNavigation(page, isMobile);
      await navigation.getByRole("link", { name: link }).click();
      await expect(page).toHaveURL(`/#${hash}`);
      await expect(page.getByRole("heading", { name: heading })).toBeInViewport({
        ratio: isMobile ? mobileRatio ?? ratio : ratio,
      });
      if (isMobile) await expect(navigation).toBeHidden();
    });
  }
});

test.describe("Theme preference", () => {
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

test.describe("Résumé", () => {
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

test.describe("Contact", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#contact");
  });

  test("shows the contact message and LinkedIn link", async ({ page }) => {
    const contact = page.getByRole("region", { name: "Let’s talk on LinkedIn." });
    await contact.scrollIntoViewIfNeeded();
    await expect(contact.getByText("Please visit my LinkedIn profile and send me a message there.")).toBeInViewport({ ratio: 1 });
    await expect(contact.getByRole("link", { name: "Message me on LinkedIn" })).toBeInViewport({ ratio: 1 });
  });

  test("opens the LinkedIn profile in a new page", async ({ page, context }) => {
    const profile = "https://www.linkedin.com/in/ammoradi/";
    await context.route("https://www.linkedin.com/**", (route) => route.fulfill({ body: "LinkedIn" }));

    const popupPromise = page.waitForEvent("popup");
    await page.getByRole("link", { name: "Message me on LinkedIn" }).click();
    await expect(await popupPromise).toHaveURL(profile);
  });
});
