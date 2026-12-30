import type { ReactNode, RefObject } from "react";
import { ImpactContext, useImpactScroll } from "../../../hooks/use-impact";

type Props = {
  heroRef: RefObject<HTMLElement | null>;
  navigationRef: RefObject<number>;
  count: number;
  children: ReactNode;
};

export function ImpactProvider({ heroRef, navigationRef, count, children }: Props) {
  const store = useImpactScroll(heroRef, navigationRef, count);
  return <ImpactContext value={store}>{children}</ImpactContext>;
}

ImpactProvider.displayName = "ImpactProvider";
