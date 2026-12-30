import { Menu, X } from "lucide-react";
import { memo } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { useMobileMenu } from "../../hooks/use-mobile-menu";
import { usePageProgress } from "../../hooks/use-page-progress";
import { NavigationLinks } from "../NavigationLinks/NavigationLinks";
import type { ThemePreference } from "../../utils/portfolio-types";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";

type Props = {
  isMobile: boolean;
  themePreference: ThemePreference;
  onChangeTheme: (preference: ThemePreference) => void;
};

export const SiteHeader = memo(function SiteHeader({
  isMobile,
  themePreference,
  onChangeTheme,
}: Props) {
  const pageProgressRef = usePageProgress();
  const { menuOpen, setMenuOpen, menuRef, menuToggleRef } = useMobileMenu(isMobile);

  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Amir Mohammad Moradi, home">
        <span className="brand-avatar" aria-hidden="true">
          {/* Exact halvings of the original keep the browser's downscaling as sharp as before. */}
          <img
            srcSet="/optimized/portrait-140.webp 1x, /optimized/portrait-280.webp 2x"
            src="/optimized/portrait-280.webp"
            alt=""
          />
        </span>
        <span className="brand-name">Amir Mohammad Moradi</span>
      </a>
      {isMobile ? (
        <>
          <div className="mobile-header-actions">
            <a
              className="mobile-header-linkedin"
              href="https://www.linkedin.com/in/ammoradi/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
            >
              <FaLinkedinIn aria-hidden="true" />
            </a>
            <button
              className="mobile-menu-toggle"
              ref={menuToggleRef}
              type="button"
              aria-label={`${menuOpen ? "Close" : "Open"} navigation menu`}
              aria-controls="mobile-menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X aria-hidden="true" />
              ) : (
                <Menu aria-hidden="true" />
              )}
            </button>
          </div>
          {menuOpen && (
            <div className="mobile-menu" id="mobile-menu" ref={menuRef}>
              <nav aria-label="Primary navigation">
                <NavigationLinks onNavigate={() => setMenuOpen(false)} />
              </nav>
              <div
                className="mobile-menu-actions"
                aria-label="Social links and appearance"
              >
                <a
                  className="mobile-menu-github"
                  href="https://github.com/ammoradi"
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaGithub aria-hidden="true" /> Github
                </a>
                <ThemeToggle preference={themePreference} onChange={onChangeTheme} />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <nav className="site-nav" aria-label="Primary navigation">
            <NavigationLinks />
          </nav>
          <div className="header-links" aria-label="Header controls">
            <a
              className="header-icon"
              href="https://www.linkedin.com/in/ammoradi/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
            >
              <FaLinkedinIn aria-hidden="true" />
            </a>
            <a
              className="header-icon"
              href="https://github.com/ammoradi"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
            >
              <FaGithub aria-hidden="true" />
            </a>
            <ThemeToggle preference={themePreference} onChange={onChangeTheme} compact />
          </div>
        </>
      )}
      <div className="page-progress" aria-hidden="true">
        <span ref={pageProgressRef} />
      </div>
    </header>
  );
});

SiteHeader.displayName = "SiteHeader";
