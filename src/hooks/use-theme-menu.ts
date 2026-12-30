import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useOutsidePress } from "./use-outside-press";

export function useThemeMenu() {
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openAtPointerDown = useRef<boolean | null>(null);

  useEffect(() => {
    const clearOutsidePress = (event: PointerEvent) => {
      if (event.type === "pointercancel" || !triggerRef.current?.contains(event.target as Node)) {
        openAtPointerDown.current = null;
      }
    };
    document.addEventListener("pointerup", clearOutsidePress);
    document.addEventListener("pointercancel", clearOutsidePress);
    return () => {
      document.removeEventListener("pointerup", clearOutsidePress);
      document.removeEventListener("pointercancel", clearOutsidePress);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    pickerRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }, [open]);

  useOutsidePress(open, [pickerRef], () => setOpen(false));

  // A touch can blur and close the menu before its click, so remember the state at press time.
  function startTriggerPress(event: ReactPointerEvent) {
    if (event.button === 0) openAtPointerDown.current = open;
  }

  function toggleFromTrigger(event: MouseEvent) {
    const previous = event.detail === 0 ? null : openAtPointerDown.current;
    openAtPointerDown.current = null;
    setOpen((wasOpen) => !(previous ?? wasOpen));
  }

  return { open, setOpen, pickerRef, triggerRef, startTriggerPress, toggleFromTrigger };
}
