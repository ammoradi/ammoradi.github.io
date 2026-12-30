import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play } from "lucide-react";
import { useImpactAutoplay, usePlaybackHint } from "../../../hooks/use-impact";
import { getInitialGalleryPlayback } from "../../../utils/initial-preferences";
import { getImpactImageSources } from "../../../utils/impact-image-sources";
import type { ImpactStory } from "../../../utils/portfolio-types";

type ImpactGalleryProps = {
  story: ImpactStory;
  index: number;
  playbackSlot?: HTMLDivElement | null;
};

export function ImpactGallery({
  story,
  index,
  playbackSlot,
}: ImpactGalleryProps) {
  const emphasizeControl = index === 0;
  const [playing, setPlaying] = useState(getInitialGalleryPlayback);
  const hintVisible = usePlaybackHint(emphasizeControl);
  const { activeImage, setHovered } = useImpactAutoplay(index, story.images?.length ?? 0, playing);

  const images = useMemo(
    () =>
      story.images?.map((image, index) => {
        const { src, srcSet, sizes } = getImpactImageSources(image, story.galleryFormat);
        // The first story is visible on load. Download its front image before the ones behind it.
        let fetchPriority: "high" | "low" | undefined;
        if (emphasizeControl) fetchPriority = index === 0 ? "high" : "low";

        return (
          <figure
            className={`impact-image-card${image.presentation ? ` impact-image-card--${image.presentation}` : ""}${index === activeImage ? " is-active" : ""}`}
            key={image.name}
          >
            <a
              className="impact-image-link"
              href={story.productUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Visit ${story.company}: ${image.caption}`}
            >
              <img
                src={src}
                srcSet={srcSet}
                sizes={sizes}
                alt={image.alt}
                loading={emphasizeControl ? "eager" : "lazy"}
                fetchPriority={fetchPriority}
              />
              <figcaption>
                <small>
                  © {story.company} / Product imagery: {story.company}
                </small>
                <span>{image.caption}</span>
              </figcaption>
            </a>
          </figure>
        );
      }),
    [story, activeImage, emphasizeControl],
  );

  const playbackButton = useMemo(() => {
    const button = (
      <button
        className={`gallery-playback${hintVisible || !playing ? " is-prominent" : ""}`}
        type="button"
        aria-label={`${playing ? "Pause" : "Start"} auto-play of screenshots`}
        onClick={() => setPlaying((current) => !current)}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        <span>{playing ? "Pause auto-play" : "Start auto-play"}</span>
      </button>
    );
    return playbackSlot ? createPortal(button, playbackSlot) : button;
  }, [hintVisible, playing, playbackSlot]);

  if (!images) return null;

  return (
    <div
      className={`impact-gallery impact-gallery-${story.galleryFormat ?? "landscape"}`}
      aria-label={`${story.company} product screenshots`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {images}
      {playbackButton}
    </div>
  );
}

ImpactGallery.displayName = "ImpactGallery";
