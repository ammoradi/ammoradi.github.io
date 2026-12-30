import { ChevronDown } from "lucide-react";
import { memo, useRef } from "react";
import { AlphaSenseImpact } from "./AlphaSenseImpact/AlphaSenseImpact";
import { BlueforsImpact } from "./BlueforsImpact/BlueforsImpact";
import { BookapoImpact } from "./BookapoImpact/BookapoImpact";
import { HeroIdentity } from "./HeroIdentity/HeroIdentity";
import { ImpactProvider } from "./ImpactProvider/ImpactProvider";
import { ImpactSlide } from "./ImpactSlide/ImpactSlide";

const impacts = [BlueforsImpact, AlphaSenseImpact, BookapoImpact];
const impactCount = impacts.length;

export const ImpactSection = memo(function ImpactSection({ isMobile }: { isMobile: boolean }) {
  const heroRef = useRef<HTMLElement>(null);
  const impactNavigationRef = useRef(0);

  const advance = () => {
    const hero = heroRef.current;
    if (!hero) return;
    const current = impactNavigationRef.current;
    if (current >= impactCount - 1)
      return document
        .getElementById("skills")
        ?.scrollIntoView({ behavior: "smooth" });
    const range = Math.max(1, hero.offsetHeight - window.innerHeight);
    const next = current + 1;
    impactNavigationRef.current = next;
    window.scrollTo({
      top: hero.offsetTop + range * ((next + 0.05) / impactCount),
      behavior: "smooth",
    });
  };

  return (
    <section
      className={`hero${isMobile ? " hero-mobile" : ""}`}
      id="top"
      aria-label="Impact stories"
      ref={heroRef}
    >
      {isMobile ? (
        <div className="mobile-impact-list">
          <HeroIdentity />
          {impacts.map((Impact, index) => (
            <article className="impact-focus-card mobile-impact-card" key={Impact.displayName}>
              <Impact index={index} count={impactCount} mobile />
            </article>
          ))}
        </div>
      ) : (
        <div
          className="hero-impact"
          aria-roledescription="carousel"
          aria-label="Selected impact"
        >
          <HeroIdentity />
          <div className="impact-stage" aria-live="polite">
            <ImpactProvider
              heroRef={heroRef}
              navigationRef={impactNavigationRef}
              count={impactCount}
            >
              {impacts.map((Impact, index) => (
                <ImpactSlide key={Impact.displayName} index={index}>
                  <Impact index={index} count={impactCount} />
                </ImpactSlide>
              ))}
            </ImpactProvider>
          </div>
          <button
            className="scroll-cue"
            type="button"
            aria-label="Explore impact stories"
            onClick={advance}
          >
            <span>Scroll through impact stories</span>
            <ChevronDown aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
});

ImpactSection.displayName = "ImpactSection";
