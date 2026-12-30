import { impactStories } from "../../../utils/impact-stories";
import { CommonImpact, type ImpactProps } from "../CommonImpact/CommonImpact";

export function BlueforsImpact(props: ImpactProps) {
  return <CommonImpact story={impactStories.Bluefors} {...props} />;
}

BlueforsImpact.displayName = "BlueforsImpact";
