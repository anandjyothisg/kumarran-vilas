import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// The site manages scroll itself, so the browser must not restore an old
// scroll position on refresh.
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

/**
 * React Router keeps the previous scroll position between routes and ignores
 * URL hashes. This scrolls to the top on a new page, or to the #section when
 * a link inside the site points at one (retrying briefly while a lazy page is
 * still rendering).
 *
 * A fresh page load always opens at the top, even if the address still ends
 * in #products from an earlier visit; the stale hash is dropped from the URL.
 */
const ScrollToTop = ({ ready = true }) => {
  const { pathname, hash, key } = useLocation();
  const firstLoad = useRef(true);
  const prevPath = useRef(pathname);

  useEffect(() => {
    // While the loading screen is up the page sits in a fixed box; scrolling
    // then would move that box instead of the window.
    if (!ready) return undefined;

    const pathChanged = prevPath.current !== pathname;
    prevPath.current = pathname;

    if (firstLoad.current) {
      firstLoad.current = false;
      if (hash) window.history.replaceState(window.history.state, '', pathname + window.location.search);
      window.scrollTo(0, 0);
      return undefined;
    }

    // A new page is handled by the page curtain (App.jsx): the jump to the
    // top happens while the curtain covers the screen.
    if (!hash) {
      if (!pathChanged) window.scrollTo(0, 0);
      return undefined;
    }

    // For a #section on another page, wait for the curtain to cover the old
    // page and the new one to mount before looking for the section.
    let frame;
    let attempts = 0;
    const tryScroll = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView();
      } else if (attempts++ < 120) {
        frame = requestAnimationFrame(tryScroll);
      }
    };
    const timer = setTimeout(tryScroll, pathChanged ? 700 : 0);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [pathname, hash, key, ready]);

  return null;
};

export default ScrollToTop;
