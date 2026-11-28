import { expect, test, type Page } from "@playwright/test";

async function expectFullWidthScreenshot(page: Page, top: number, bottom: number, name: string, scrollTop = 0) {
  await page.evaluate((top) => window.scrollTo({ top, left: 0, behavior: "instant" }), scrollTop);
  await expect(page).toHaveScreenshot(name, {
    fullPage: true,
    clip: { x: 0, y: top, width: page.viewportSize()!.width, height: bottom - top },
  });
}

const stories = [
  { company: "Bluefors", heading: "Interfaces built to stay on forever.", image: "Bluefors control software data viewer" },
  { company: "AlphaSense", heading: "A decade of code, made micro-frontends.", image: "AlphaSense industry monitoring interface" },
  { company: "Bookapo", heading: "A platform scaled 100×.", image: "Bookapo mobile app on two phones" },
];

test.use({ reducedMotion: "reduce" });
test.describe.configure({ mode: "parallel" });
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
        const frame = isMobile ? card : page.locator(".hero-impact");
        const { top, bottom, scrollTop } = await frame.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return { top: bounds.top + window.scrollY, bottom: bounds.bottom + window.scrollY, scrollTop: window.scrollY };
        });
        const frameBounds = isMobile ? await page.locator(".mobile-impact-list").boundingBox() : null;
        const frameTop = frameBounds ? frameBounds.y + scrollTop : top;
        const frameBottom = frameBounds ? frameTop + frameBounds.height : bottom;
        if (isMobile) {
          await expectFullWidthScreenshot(page, index === 0 ? frameTop : top, index === stories.length - 1 ? frameBottom : bottom, name);
        } else {
          await expect(page).toHaveScreenshot(name, {
            clip: { x: 0, y: top - scrollTop, width: page.viewportSize()!.width, height: bottom - top },
          });
        }
      });
    }

    test("Header matches its screenshot", async ({ page }) => {
      await expect(page.getByRole("banner")).toHaveScreenshot(`header-${colorScheme}.png`);
    });

    test("Skills matches its screenshot", async ({ page }) => {
      const skills = page.getByRole("region", { name: "The tools & skills behind the outcomes." });
      const bounds = (await skills.boundingBox())!;
      await expectFullWidthScreenshot(page, bounds.y, bounds.y + bounds.height, `skills-${colorScheme}.png`);
    });

    test("open résumé preview matches its screenshot", async ({ page }) => {
      const resume = page.getByRole("article", { name: "Resume preview card" });
      await resume.getByRole("tab", { name: "PDF preview" }).click();
      const image = resume.getByRole("img", { name: "Preview of Amir Mohammad Moradi's resume" });
      await expect.poll(() => image.evaluate((preview: HTMLImageElement) => preview.naturalWidth)).toBeGreaterThan(0);
      await page.mouse.move(0, 0);
      // The displayed date comes from the PDF file's checkout timestamp.
      await page.locator(".resume-updated time").evaluate((time) => { time.textContent = "1 January 2026"; });
      await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
      const bounds = (await page.getByRole("region", { name: "The story so far." }).boundingBox())!;
      await expectFullWidthScreenshot(page, bounds.y, bounds.y + bounds.height, `resume-${colorScheme}.png`);
    });

    test("Cyrus Cylinder résumé matches its screenshot", async ({ page }) => {
      const resume = page.getByRole("article", { name: "Resume preview card" });
      await resume.getByRole("tab", { name: "Cyrus Cylinder" }).click();
      await expect(resume.getByRole("status")).toBeHidden();
      await page.mouse.move(0, 0);
      await page.locator(".resume-updated time").evaluate((time) => { time.textContent = "1 January 2026"; });
      await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
      const bounds = (await page.getByRole("region", { name: "The story so far." }).boundingBox())!;
      await expectFullWidthScreenshot(page, bounds.y, bounds.y + bounds.height, `resume-cylinder-${colorScheme}.png`);
    });

    test("Contact matches its screenshot", async ({ page }) => {
      const contact = page.getByRole("region", { name: "Let’s talk on LinkedIn." });
      const bounds = (await contact.boundingBox())!;
      await expectFullWidthScreenshot(page, bounds.y, bounds.y + bounds.height, `contact-${colorScheme}.png`);
    });

    for (const [previous, next] of [
      ["impact", "skills"],
      ["skills", "resume"],
      ["resume", "contact"],
    ]) {
      test(`Gap between ${previous} and ${next} sections matches its screenshot`, async ({ page }) => {
        const before = (await page.locator(`#${previous === "impact" ? "top" : previous}`).boundingBox())!;
        const after = (await page.locator(`#${next}`).boundingBox())!;
        const top = before.y + before.height - 32;
        await expectFullWidthScreenshot(page, top, after.y + 32, `gap-${previous}-${next}-${colorScheme}.png`, Math.max(0, top - 200));
      });
    }

    test("Footer matches its screenshot", async ({ page }) => {
      // Keep the copyright year stable across calendar years.
      await page.clock.setFixedTime(new Date("2026-07-01T12:00:00Z"));
      await page.reload();
      await expect(page.getByRole("contentinfo")).toHaveScreenshot(`footer-${colorScheme}.png`);
    });
  });
}
