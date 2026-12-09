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
import ShopLayer from './components/shop/ShopLayer';
import SplashOverlay from './components/SplashOverlay';

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

export const links = () => [
  // The one font file every page needs, fetched in parallel with the CSS.
  { rel: 'preload', href: fontUrl, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  { rel: 'icon', href: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
];

// Runs before first paint and decides whether the first-visit loading screen plays, by adding
// `html.splash` (SplashOverlay.jsx + index.css do the rest in plain CSS). It plays on the home page
// on a visitor's first visit in a tab (sessionStorage flag, written when it ends or is skipped).
// Never for crawlers, automation or other pages. `?splash=1` forces it, `?splash=0` skips it. In
// development the console says why it did or did not play. Reduced motion is handled in CSS (a short
// static fade instead of the slide). Server-rendered HTML never has the class, so no-JS visitors
// and bots see the page at once.
const splashScript = (dev) => `(function(){var d=document.documentElement,play=false,why='';try{var m=location.search.match(/[?&](?:__)?splash=([01])/),ua=navigator.userAgent;if(m&&m[1]==='0')why='?splash=0';else if(m&&m[1]==='1'){play=true;why='forced by ?splash=1'}else if(location.pathname!=='/')why='not the home page';else if(sessionStorage.getItem('pkv-splash'))why='already played in this tab (sessionStorage pkv-splash; open a new tab or add ?splash=1)';else if(navigator.webdriver)why='automation (navigator.webdriver)';else if(/bot|crawl|spider|slurp|lighthouse|headless/i.test(ua))why='crawler or headless user agent';else{play=true;why='first visit in this tab'}if(play)d.classList.add('splash')}catch(e){why='error: '+e.message}${dev ? "console.info('[splash] '+(play?'playing':'skipped')+': '+why)" : ''}})()`;

// If scripts are blocked, entrance animations that start hidden must still show.
const NOSCRIPT_CSS = '[style*="opacity: 0"],[style*="opacity:0"]{opacity:1!important;transform:none!important;clip-path:none!important}';

export function Layout({ children }) {
  return (
    <html lang={SITE.lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={SITE.themeColor} />
        <script dangerouslySetInnerHTML={{ __html: splashScript(import.meta.env.DEV) }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
        </noscript>
        <Meta />
        <Links />
      </head>
      <body>
        <SplashOverlay />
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
      <ShopLayer />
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
