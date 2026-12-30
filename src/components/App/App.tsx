import { useMobileLayout } from "../../hooks/use-mobile-layout";
import { useTheme } from "../../hooks/use-theme";
import { ContactSection } from "../ContactSection/ContactSection";
import { Divider } from "../Divider/Divider";
import { ImpactSection } from "../ImpactSection/ImpactSection";
import { ResumeSection } from "../ResumeSection/ResumeSection";
import { SiteFooter } from "../SiteFooter/SiteFooter";
import { SiteHeader } from "../SiteHeader/SiteHeader";
import { SkillsSection } from "../SkillsSection/SkillsSection";

export default function App() {
  const isMobile = useMobileLayout();
  const { themePreference, changeTheme } = useTheme();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader
        isMobile={isMobile}
        themePreference={themePreference}
        onChangeTheme={changeTheme}
      />
      <main id="main-content">
        <ImpactSection isMobile={isMobile} />
        <Divider />
        <SkillsSection />
        <Divider />
        <ResumeSection />
        <Divider />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
