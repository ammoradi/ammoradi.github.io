import { impactStories } from "../../../utils/impact-stories";
import { CommonImpact, type ImpactProps } from "../CommonImpact/CommonImpact";

export function AlphaSenseImpact(props: ImpactProps) {
  return <CommonImpact story={impactStories.AlphaSense} {...props} />;
}

AlphaSenseImpact.displayName = "AlphaSenseImpact";
