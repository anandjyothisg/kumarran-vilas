import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'motion/react';
import LoadingPage from './components/LoadingPage';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import { preloadSiteAssets } from './lib/preloadAssets';
import { SiteReadyContext } from './lib/ready';

// The home page is the landing page for most visitors, so it stays in the main
// bundle; the other routes download separately (and are prefetched during the
// loading screen).
const ProductPage = lazy(() => import('./pages/ProductPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

const SPLASH_MIN_MS = 3000; // the branded intro always plays this long
const SPLASH_MAX_MS = 12000; // never hold a slow connection on the splash longer than this
const SLIDE_OUT_MS = 800;

function AppContent() {
  // Shown on every full page load, on whichever page the visitor lands on.
  // Moving between pages inside the site never shows it again.
  const [isLoading, setIsLoading] = useState(true);
  const [showTransition, setShowTransition] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) return undefined;

    let cancelled = false;
    let transitionTimer;
    const minDelay = new Promise((resolve) => setTimeout(resolve, SPLASH_MIN_MS));
    const maxDelay = new Promise((resolve) => setTimeout(resolve, SPLASH_MAX_MS));
    // Download every image, the route/chat code and the font while the
    // loading screen is up, so the site appears fully loaded.
    const assets = preloadSiteAssets(window.location.pathname, (p) => {
      if (!cancelled) setProgress(p * 100);
    });

    Promise.race([Promise.all([minDelay, assets]), maxDelay]).then(() => {
      if (cancelled) return;
      setProgress(100);
      setShowTransition(true);
      transitionTimer = setTimeout(() => setIsLoading(false), SLIDE_OUT_MS);
    });

    return () => {
      cancelled = true;
      clearTimeout(transitionTimer);
    };
    // runs once, for the initial page load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <ScrollToTop ready={!isLoading} />
      {isLoading && (
        <div
          className={`fixed inset-0 z-[100] bg-black transition-transform duration-800 ease-in-out ${
            showTransition ? '-translate-x-full' : 'translate-x-0'
          }`}
        >
          <LoadingPage progress={progress} />
        </div>
      )}

      {/* The site renders behind the splash from the start (same element, so
          nothing re-mounts or re-loads when the splash slides away). */}
      <div
        className={
          isLoading
            ? `fixed inset-0 overflow-hidden transition-transform duration-800 ease-in-out ${
                showTransition ? 'translate-x-0' : 'translate-x-full'
              }`
            : undefined
        }
        aria-hidden={isLoading || undefined}
      >
        <SiteReadyContext.Provider value={!isLoading || showTransition}>
        <Suspense fallback={<div className="min-h-[100dvh] bg-bg" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product" element={<Navigate to="/#products" replace />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        </SiteReadyContext.Provider>
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      {/* Motion features load once (domMax: drag on the hero, layout on the product grid);
          reducedMotion="user" drops travel for visitors who ask for less. */}
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <AppContent />
        </MotionConfig>
      </LazyMotion>
    </Router>
  );
}

export default App;
