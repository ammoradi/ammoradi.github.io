import { expect, test } from "@playwright/test";

test.describe("Contact section", () => {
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
