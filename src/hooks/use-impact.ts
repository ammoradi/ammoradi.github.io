import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

function createStoryStore() {
  let current = 0;
  const listeners = new Set<() => void>();

  return {
    isActive: (index: number) => index === current,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    select(index: number) {
      if (current === index) return;
      current = index;
      listeners.forEach((notify) => notify());
    },
  };
}

export const ImpactContext = createContext<ReturnType<typeof createStoryStore> | null>(null);

function getScrollRange(hero: HTMLElement) {
  return Math.max(1, hero.offsetHeight - window.innerHeight);
}

export function useImpactNavigation(count: number) {
  const heroRef = useRef<HTMLElement>(null);
  const navigationRef = useRef(0);

  function advance() {
    const hero = heroRef.current;
    if (!hero) return;
    const current = navigationRef.current;
    if (current >= count - 1) {
      document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const next = current + 1;
    navigationRef.current = next;
    window.scrollTo({
      top: hero.offsetTop + getScrollRange(hero) * ((next + 0.05) / count),
      behavior: "smooth",
    });
  }

  return { heroRef, navigationRef, advance };
}

export function useImpactScroll(
  heroRef: RefObject<HTMLElement | null>,
  navigationRef: RefObject<number>,
  count: number,
) {
  const [store] = useState(createStoryStore);

  useEffect(() => {
    function update() {
      const hero = heroRef.current;
      if (!hero) return;
      const progress = Math.max(0, (window.scrollY - hero.offsetTop) / getScrollRange(hero));
      const index = Math.min(count - 1, Math.floor(progress * count));
      navigationRef.current = index;
      store.select(index);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [heroRef, navigationRef, count, store]);

  return store;
}

export function useImpactSlide(index: number) {
  const store = useContext(ImpactContext);
  if (!store) throw new Error("ImpactSlide requires an ImpactProvider");
  const active = useSyncExternalStore(store.subscribe, () => store.isActive(index));
  const articleRef = useRef<HTMLElement>(null);

  // Keep the existing heading anchor on the visible story only.
  useLayoutEffect(() => {
    if (!active) return;
    const heading = articleRef.current?.querySelector("h1");
    if (!heading) return;
    heading.id = "hero-title";
    return () => heading.removeAttribute("id");
  }, [active]);

  return { active, articleRef };
}

export function usePlaybackHint(emphasized: boolean) {
  const [visible, setVisible] = useState(emphasized);

  useEffect(() => {
    if (!emphasized) return;
    const timeout = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(timeout);
  }, [emphasized]);

  return visible;
}

export function useImpactAutoplay(index: number, imageCount: number, playing: boolean) {
  // Mobile stories are stacked, so their galleries have no slide subscription.
  const store = useContext(ImpactContext);
  const [activeImage, setActiveImage] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let interval: number | undefined;

    function syncPlayback() {
      const active = !store || store.isActive(index);
      if (!active && hovered) setHovered(false);
      if (!active || imageCount < 2 || !playing || hovered) {
        window.clearInterval(interval);
        interval = undefined;
      } else if (interval === undefined) {
        interval = window.setInterval(
          () => setActiveImage((current) => (current + 1) % imageCount),
          4600,
        );
      }
    }

    syncPlayback();
    const unsubscribe = store?.subscribe(syncPlayback);
    return () => {
      unsubscribe?.();
      window.clearInterval(interval);
    };
  }, [store, index, hovered, imageCount, playing]);

  return { activeImage, setHovered };
}
