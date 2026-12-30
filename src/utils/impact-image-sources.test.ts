import indexHtml from "../../index.html?raw";
import { describe, expect, it } from "vitest";
import { getImpactImageSources } from "./impact-image-sources";
import { impactStories } from "./impact-stories";

describe("impact image sources", () => {
  it("preloads the same candidates the first Impact image offers", () => {
    const page = new DOMParser().parseFromString(indexHtml, "text/html");
    const preload = page.querySelector('link[rel="preload"][as="image"]');
    const { src, srcSet, sizes } = getImpactImageSources(
      impactStories.Bluefors.images[0],
      impactStories.Bluefors.galleryFormat,
    );

    expect(preload?.getAttribute("href")).toBe(src);
    expect(preload?.getAttribute("imagesrcset")).toBe(srcSet);
    expect(preload?.getAttribute("imagesizes")).toBe(sizes);
  });
});
