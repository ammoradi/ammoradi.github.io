import type { ReactNode } from "react";
import { useImpactSlide } from "../../../hooks/use-impact";

type Props = {
  index: number;
  children: ReactNode;
};

export function ImpactSlide({ index, children }: Props) {
  const { active, articleRef } = useImpactSlide(index);

  return (
    <article
      ref={articleRef}
      className="impact-focus-card"
      inert={!active}
      aria-hidden={active ? undefined : true}
    >
      {children}
    </article>
  );
}

ImpactSlide.displayName = "ImpactSlide";
