import { expect, test, type Locator, type Page } from "@playwright/test";

async function expectSectionScreenshot(page: Page, section: Locator, name: string) {
  const clip = await section.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + window.scrollX, y: y + window.scrollY, width, height };
  });
  // Keep the header at the top of the document while capturing the section below it.
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await expect(page).toHaveScreenshot(name, { fullPage: true, clip });
}

const stories = [
  { company: "Bluefors", heading: "Interfaces built to stay on forever.", image: "Bluefors control software data viewer" },
  { company: "AlphaSense", heading: "A decade of code, made micro-frontends.", image: "AlphaSense industry monitoring interface" },
  { company: "Bookapo", heading: "A platform scaled 100×.", image: "Bookapo mobile app on two phones" },
];

test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const [index, story] of stories.entries()) {
      test(`Impact · ${story.company} matches its screenshot`, async ({ page, isMobile }) => {
        const impact = page.getByRole("region", { name: "Impact stories" });
        if (!isMobile) {
          for (const nextStory of stories.slice(1, index + 1)) {
            await impact.getByRole("button", { name: "Explore impact stories" }).click();
            await expect(impact.getByRole("heading", { name: nextStory.heading })).toBeInViewport();
          }
        }

        const card = impact.getByRole("article").filter({
          has: page.getByRole("heading", { name: story.heading }),
        });
        await card.scrollIntoViewIfNeeded();
        await expect(card.getByRole("button", { name: "Play automatic screenshot rotation" })).toBeVisible();
        const image = card.getByRole("img", { name: story.image });
        await expect.poll(() => image.evaluate((preview: HTMLImageElement) => preview.naturalWidth)).toBeGreaterThan(0);
        const name = `impact-${story.company.toLowerCase()}-${colorScheme}.png`;
        if (isMobile) {
          await expectSectionScreenshot(page, card, name);
        } else {
          await expect(card).toHaveScreenshot(name);
        }
      });
    }

    test("Header matches its screenshot", async ({ page }) => {
      await expect(page.getByRole("banner")).toHaveScreenshot(`header-${colorScheme}.png`);
    });

    test("Skills matches its screenshot", async ({ page }) => {
      const skills = page.getByRole("region", { name: "The tools & skills behind the outcomes." });
      await expectSectionScreenshot(page, skills, `skills-${colorScheme}.png`);
    });

    test("open résumé preview matches its screenshot", async ({ page }) => {
      const resume = page.getByRole("article", { name: "Resume preview card" });
      await resume.getByRole("tab", { name: "PDF preview" }).click();
      const image = resume.getByRole("img", { name: "Preview of Amir Mohammad Moradi's resume" });
      await expect.poll(() => image.evaluate((preview: HTMLImageElement) => preview.naturalWidth)).toBeGreaterThan(0);
      await page.mouse.move(0, 0);
      await expectSectionScreenshot(page, resume, `resume-${colorScheme}.png`);
    });

    test("Contact matches its screenshot", async ({ page }) => {
      const contact = page.getByRole("region", { name: "Let’s talk on LinkedIn." });
      await expect(contact).toHaveScreenshot(`contact-${colorScheme}.png`);
    });

    test("Footer matches its screenshot", async ({ page }) => {
      // Keep the copyright year stable across calendar years.
      await page.clock.setFixedTime(new Date("2026-07-01T12:00:00Z"));
      await page.reload();
      await expect(page.getByRole("contentinfo")).toHaveScreenshot(`footer-${colorScheme}.png`);
    });
  });
}
