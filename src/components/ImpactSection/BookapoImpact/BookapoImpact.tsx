import { impactStories } from "../../../utils/impact-stories";
import { CommonImpact, type ImpactProps } from "../CommonImpact/CommonImpact";

export function BookapoImpact(props: ImpactProps) {
  return <CommonImpact story={impactStories.Bookapo} {...props} />;
}

BookapoImpact.displayName = "BookapoImpact";
