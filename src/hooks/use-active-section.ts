import { useSyncExternalStore } from "react";
import { navigationLinks } from "../utils/navigation-links";
import type { SectionId } from "../utils/portfolio-types";

let activeSection: SectionId = "top";
const listeners = new Set<() => void>();

function updateActiveSection() {
  const pageRange = document.documentElement.scrollHeight - window.innerHeight;
  const activationPoint = window.scrollY + 96;
  const next = window.scrollY >= pageRange - 4
    ? "contact"
    : navigationLinks.reduce<SectionId>((current, link) => {
        const section = document.getElementById(link.id);
        return section && section.offsetTop <= activationPoint ? link.id : current;
      }, "top");

  if (next === activeSection) return;
  activeSection = next;
  listeners.forEach((notify) => notify());
}

// Measure the page once per scroll, even though each link subscribes separately.
export function subscribeToActiveSection(notify: () => void) {
  if (listeners.size === 0) {
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
  }
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    }
  };
}

export function getActiveSection() {
  return activeSection;
}

export function useIsActiveSection(id: SectionId) {
  return useSyncExternalStore(subscribeToActiveSection, () => activeSection === id);
}
