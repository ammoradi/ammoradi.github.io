import { useEffect, useRef, useState } from "react";
import { useOutsidePress } from "./use-outside-press";

export function useMobileMenu(isMobile: boolean) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  useOutsidePress(menuOpen, [menuRef, menuToggleRef], () => setMenuOpen(false));

  return { menuOpen, setMenuOpen, menuRef, menuToggleRef };
}
