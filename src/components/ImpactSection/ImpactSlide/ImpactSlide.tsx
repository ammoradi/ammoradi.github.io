import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useIsActiveImpact } from "../../../hooks/use-impact";

type Props = {
  index: number;
  children: ReactNode;
};

export function ImpactSlide({ index, children }: Props) {
  const active = useIsActiveImpact(index);
  const article = useRef<HTMLElement>(null);

  // Keep the existing heading anchor on the visible story only.
  useLayoutEffect(() => {
    if (!active) return;
    const heading = article.current?.querySelector("h1");
    if (!heading) return;
    heading.id = "hero-title";
    return () => heading.removeAttribute("id");
  }, [active]);

  return (
    <article
      ref={article}
      className="impact-focus-card"
      inert={!active}
      aria-hidden={active ? undefined : true}
    >
      {children}
    </article>
  );
}

ImpactSlide.displayName = "ImpactSlide";
