import { expect, test } from "@playwright/test";

const stories = [
  { heading: "Interfaces built to stay on forever.", image: "Visit Bluefors: Live data", link: "View Bluefors control software", url: "https://bluefors.com/products/dilution-refrigerator-measurement-systems/control-software/" },
  { heading: "A decade of code, made micro-frontends.", image: "Visit AlphaSense: Industry intelligence", link: "Visit AlphaSense", url: "https://www.alpha-sense.com/" },
  { heading: "A platform scaled 100×.", image: "Visit Bookapo: Mobile experience", link: "Visit Bookapo", url: "https://bookapo.com/" },
];

test.describe("Impact section", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [index, story] of stories.entries()) {
    for (const [kind, name] of [["image", story.image], ["product link", story.link]]) {
      test(`${story.heading} ${kind} opens its product site`, async ({ page, context, isMobile }) => {
        await context.route(story.url, (route) => route.fulfill({ body: story.heading }));
        await page.goto("/");
        const impact = page.getByRole("region", { name: "Impact stories" });
        if (!isMobile) {
          for (const next of stories.slice(1, index + 1)) {
            await impact.getByRole("button", { name: "Explore impact stories" }).click();
            await expect(impact.getByRole("heading", { name: next.heading })).toBeInViewport();
          }
        }
        const card = impact.getByRole("article").filter({ has: page.getByRole("heading", { name: story.heading }) });
        const popup = page.waitForEvent("popup");
        await card.getByRole("link", { name, exact: true }).click();
        await expect(await popup).toHaveURL(story.url);
      });
    }
  }

  test("explores each story and continues to Skills", async ({ page, isMobile }) => {
    test.skip(isMobile, "The explore button is displayed on desktop only.");
    await page.goto("/");
    const impact = page.getByRole("region", { name: "Impact stories" });
    for (const story of stories.slice(1)) {
      await impact.getByRole("button", { name: "Explore impact stories" }).click();
      await expect(impact.getByRole("heading", { name: story.heading })).toBeInViewport();
    }
    await impact.getByRole("button", { name: "Explore impact stories" }).click();
    await expect(page.getByRole("heading", { name: "The tools & skills behind the outcomes." })).toBeInViewport();
  });
});
