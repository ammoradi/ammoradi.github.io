import { expect, test, type Page } from "@playwright/test";

async function openNavigation(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
  }
  return page.getByRole("navigation", { name: "Primary navigation" });
}

test.describe("Header navigation", () => {
  const destinations = [
    { link: "Tools & Skills", hash: "skills", heading: "The tools & skills behind the outcomes.", ratio: 0.5, mobileRatio: 0.5 },
    { link: "Resume", hash: "resume", heading: "The story so far.", ratio: 0.5, mobileRatio: 0.5 },
    { link: "Contact", hash: "contact", heading: "Let’s talk on LinkedIn.", ratio: 1, mobileRatio: 1 },
    { link: "Impact", hash: "top", heading: "Interfaces built to stay on forever.", ratio: 1, mobileRatio: 0.5 },
  ];

  for (const { link, hash, heading, ratio, mobileRatio } of destinations) {
    test(`${link} brings its heading into view`, async ({ page, isMobile }) => {
      await page.goto("/");
      if (hash === "top") {
        // Start below the fold so this checks navigation back to the top.
        await page.getByRole("heading", { name: "Let’s talk on LinkedIn." }).scrollIntoViewIfNeeded();
      }
      const navigation = await openNavigation(page, isMobile);
      await navigation.getByRole("link", { name: link }).click();
      await expect(page).toHaveURL(`/#${hash}`);
      await expect(page.getByRole("heading", { name: heading })).toBeInViewport({
        ratio: isMobile ? mobileRatio : ratio,
      });
      if (isMobile) await expect(navigation).toBeHidden();
    });
  }
});
