import { ChevronDown } from "lucide-react";
import { memo } from "react";
import { useImpactNavigation } from "../../hooks/use-impact";
import { AlphaSenseImpact } from "./AlphaSenseImpact/AlphaSenseImpact";
import { BlueforsImpact } from "./BlueforsImpact/BlueforsImpact";
import { BookapoImpact } from "./BookapoImpact/BookapoImpact";
import { HeroIdentity } from "./HeroIdentity/HeroIdentity";
import { ImpactProvider } from "./ImpactProvider/ImpactProvider";
import { ImpactSlide } from "./ImpactSlide/ImpactSlide";

const impacts = [BlueforsImpact, AlphaSenseImpact, BookapoImpact];
const impactCount = impacts.length;

export const ImpactSection = memo(function ImpactSection({ isMobile }: { isMobile: boolean }) {
  const { heroRef, navigationRef, advance } = useImpactNavigation(impactCount);

  return (
    <section
      className={`hero${isMobile ? " hero-mobile" : ""}`}
      id="top"
      aria-label="Impact stories"
      ref={heroRef}
    >
      {isMobile ? (
        <div className="mobile-impact-list">
          <h1 className="visually-hidden">Amir Mohammad Moradi, Frontend Tech Lead</h1>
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
              navigationRef={navigationRef}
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
