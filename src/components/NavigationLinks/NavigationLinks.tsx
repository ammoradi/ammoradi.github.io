import { navigationLinks } from "../../utils/navigation-links";
import { NavigationLink } from "../NavigationLink/NavigationLink";

export function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return navigationLinks.map(({ id, label }) => (
    <NavigationLink
      key={id}
      id={id}
      label={label}
      onNavigate={onNavigate}
    />
  ));
}
