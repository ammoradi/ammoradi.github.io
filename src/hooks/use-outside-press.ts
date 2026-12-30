import { useEffect, useEffectEvent, type RefObject } from "react";

export function useOutsidePress(
  active: boolean,
  insideRefs: RefObject<HTMLElement | null>[],
  onOutsidePress: () => void,
) {
  const handlePress = useEffectEvent((event: PointerEvent) => {
    const { target } = event;
    if (target instanceof Node && !insideRefs.some((ref) => ref.current?.contains(target))) {
      onOutsidePress();
    }
  });

  useEffect(() => {
    if (!active) return;
    const listener = (event: PointerEvent) => handlePress(event);
    document.addEventListener("pointerdown", listener);
    return () => document.removeEventListener("pointerdown", listener);
  }, [active]);
}
