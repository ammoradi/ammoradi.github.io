import widthsByName from "./impact-image-widths.json";
import type { ImpactStory } from "./portfolio-types";

type ImpactImage = NonNullable<ImpactStory["images"]>[number];

// Rendered image widths from the gallery CSS, including the active card's 1.035 scale.
// Never understate them: the browser would pick a file that is too small and blur it.
const sizes = {
  landscape: "(max-width: 740px) min(85vw - 48px, 398px), clamp(300px, 34.7vw, 514px)",
  square: "(max-width: 740px) min(70.4vw - 39px, 348px), clamp(220px, 25.7vw, 365px)",
  bookapoLandscape: "(max-width: 740px) calc(91vw - 50px), max(300px, 34.7vw)",
  bookapoPortrait: "(max-width: 740px) min(70.4vw - 64px, 216px), clamp(170px, 19.4vw, 304px)",
};

export function getImpactImageSources(
  { name, presentation }: ImpactImage,
  galleryFormat: ImpactStory["galleryFormat"] = "landscape",
) {
  const layout = galleryFormat !== "bookapo"
    ? galleryFormat
    : presentation === "portrait" ? "bookapoPortrait" : "bookapoLandscape";
  const widths = widthsByName[name];
  const url = (width: number) => `/optimized/${name}-${width}.webp`;

  return {
    src: url(widths[widths.length - 1]),
    srcSet: widths.map((width) => `${url(width)} ${width}w`).join(", "),
    sizes: sizes[layout],
  };
}
