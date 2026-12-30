import { useEffect, useRef } from "react";

export function usePageProgress() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.CSS?.supports?.("animation-timeline: scroll(root)")) return;

    function update() {
      if (!ref.current) return;
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / range));
      ref.current.style.transform = `scaleX(${progress})`;
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return ref;
}
