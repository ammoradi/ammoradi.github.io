import { memo } from "react";
import { useIsActiveSection } from "../../hooks/use-active-section";
import type { SectionId } from "../../utils/portfolio-types";

type Props = {
  id: SectionId;
  label: string;
  onNavigate?: () => void;
};

export const NavigationLink = memo(function NavigationLink({
  id,
  label,
  onNavigate,
}: Props) {
  const active = useIsActiveSection(id);
  return (
    <a
      href={`#${id}`}
      aria-current={active ? "location" : undefined}
      onClick={onNavigate}
    >
      {label}
    </a>
  );
});

NavigationLink.displayName = "NavigationLink";
