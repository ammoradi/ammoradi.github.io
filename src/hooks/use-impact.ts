import {
  createContext,
  useContext,
  useEffect,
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
      const range = Math.max(1, hero.offsetHeight - window.innerHeight);
      const progress = Math.max(0, (window.scrollY - hero.offsetTop) / range);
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

export function useIsActiveImpact(index: number) {
  const store = useContext(ImpactContext);
  if (!store) throw new Error("ImpactSlide requires an ImpactProvider");
  return useSyncExternalStore(store.subscribe, () => store.isActive(index));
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
