import { Links, Meta, Scripts, Link, useLocation, useOutlet, isRouteErrorResponse } from 'react-router';
import { LazyMotion, MotionConfig, AnimatePresence, m } from 'motion/react';
import './index.css';
import fontUrl from './assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2?url';
import { SITE } from './config/site.js';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileNav from './components/MobileNav';
import AIAssistant from './components/AIChat.jsx';
import ScrollToTop from './components/ScrollToTop';
import PageCurtain from './components/PageCurtain';
import Splash from './components/Splash';

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

export const links = () => [
  // The one font file every page needs, fetched in parallel with the CSS.
  { rel: 'preload', href: fontUrl, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  { rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
];

// Runs before first paint. At most once per browser session, on the home page
// only, never for crawlers/automation or visitors who prefer reduced motion,
// it flags <html> so a short pure-CSS brand curtain plays (index.css). The
// curtain removes itself by CSS animation even if JavaScript never loads, so
// it can not trap anyone. Server-rendered HTML contains no curtain.
const SPLASH_SCRIPT = `try{var f=/[?&]__splash=1/.test(location.search);if(location.pathname==='/'&&(f||(!sessionStorage.getItem('pkv-splash')&&!navigator.webdriver&&!/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)))&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('pkv-splash','1');document.documentElement.classList.add('splash')}}catch(e){}`;

// If scripts are blocked, entrance animations that start hidden must still show.
const NOSCRIPT_CSS = '[style*="opacity: 0"],[style*="opacity:0"]{opacity:1!important;transform:none!important;clip-path:none!important}';

export function Layout({ children }) {
  return (
    <html lang={SITE.lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={SITE.themeColor} />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
        </noscript>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Shell({ children, location }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[120] focus:rounded-[3px] focus:bg-ink focus:px-4 focus:py-3 focus:font-semibold focus:text-paper focus:outline-none focus:ring-2 focus:ring-gold-pale"
      >
        Skip to main content
      </a>
      <ScrollToTop />
      <Splash />
      <div className="site-slide">
      <Navbar />
      {/* Moving to another page plays the curtain: the old page is covered, the
          window jumps to the top unseen, then the new page is revealed. The
          arrival half of the curtain is not rendered on the first load. */}
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      >
        <m.div key={location.pathname}>
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <PageCurtain arrival={location.key !== 'default'} />
        </m.div>
      </AnimatePresence>
      </div>
      <MobileNav />
      <AIAssistant />
    </>
  );
}

export default function Root() {
  const location = useLocation();
  // useOutlet() hands back the element for the page being shown *now*, so the
  // page that is leaving keeps its own content while the curtain covers it.
  const outlet = useOutlet();
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <Shell location={location}>{outlet}</Shell>
      </MotionConfig>
    </LazyMotion>
  );
}

export function ErrorBoundary({ error }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className="grid min-h-[100dvh] place-items-center bg-amber-50 px-4 text-center">
      <div className="max-w-md">
        <h1 className="t-h2 text-maroon-900">{notFound ? 'This page could not be found' : 'Something went wrong'}</h1>
        <p className="t-body mt-3 text-stone-600">
          {notFound ? 'The link may be mistyped or out of date.' : 'Please reload the page, or call us on WhatsApp or phone to order.'}
        </p>
        <Link to="/" className="btn-sky mt-6 inline-block rounded-md px-6 py-3 font-semibold">Go to the home page</Link>
      </div>
    </main>
  );
}
