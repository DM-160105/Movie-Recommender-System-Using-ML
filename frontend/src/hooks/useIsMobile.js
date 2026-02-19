import { useState, useEffect } from "react";

/**
 * Hook that returns:
 *  - isMobile  → boolean, use in JSX:  {isMobile && <MobileOnly />}
 *  - m(a, b)   → returns `a` on mobile, `b` on desktop — perfect for className
 *
 * Example:
 *   const { isMobile, m } = useMobile();
 *   <nav className={`fixed ${m("top-3 left-5", "top-4 left-20")}`}>
 *   {isMobile && <MobileMenu />}
 */
export default function useMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth < breakpoint,
  );

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const handler = (e) => setIsMobile(e.matches);

    mql.addEventListener("change", handler);
    setIsMobile(mql.matches);

    return () => mql.removeEventListener("change", handler);
  }, [breakpoint]);

  /** Pick first value on mobile, second on desktop */
  const m = (mobileVal, desktopVal) => (isMobile ? mobileVal : desktopVal);

  return { isMobile, m };
}
