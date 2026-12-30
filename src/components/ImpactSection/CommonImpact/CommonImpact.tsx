import { ExternalLink } from "lucide-react";
import { useState } from "react";
import type { ImpactStory } from "../../../utils/portfolio-types";
import { ImpactGallery } from "../ImpactGallery/ImpactGallery";

export type ImpactProps = {
  index: number;
  count: number;
  mobile?: boolean;
};

export function CommonImpact({
  story,
  index,
  count,
  mobile = false,
}: ImpactProps & { story: ImpactStory }) {
  const Heading = mobile ? "h2" : "h1";
  const [playbackSlot, setPlaybackSlot] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <div className="impact-card-topline">
        <div className="impact-card-labels">
          <p>{story.company}</p>
          <span aria-hidden="true">›</span>
          <p>{story.kicker}</p>
        </div>
        {!mobile && (
          <div className="impact-card-counter">
            <span>{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <div ref={setPlaybackSlot} />
          </div>
        )}
      </div>
      <div className="impact-story-copy">
        <Heading>{story.title}</Heading>
        <dl className="impact-metrics impact-metrics-compact">
          {story.metrics.map((metric) => (
            <div key={metric.label}>
              <dt>{metric.value}</dt>
              <dd>{metric.label}</dd>
            </div>
          ))}
        </dl>
        {story.productUrl && (
          <a
            className="impact-product-link"
            href={story.productUrl}
            target="_blank"
            rel="noreferrer"
          >
            {story.productLabel}
            <ExternalLink aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="impact-story-side">
        <ImpactGallery
          story={story}
          index={index}
          playbackSlot={playbackSlot}
        />
      </div>
      {mobile && <div className="mobile-impact-playback" ref={setPlaybackSlot} />}
    </>
  );
}

CommonImpact.displayName = "CommonImpact";
