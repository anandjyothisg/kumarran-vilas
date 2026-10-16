import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileNav from '../components/MobileNav';
import { EASE_OUT } from '../components/motion-tokens';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

function NotFoundPage() {
  useDocumentMeta({
    title: 'Page not found — Palani Kumarran Vilas',
    robots: 'noindex',
  });

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <Navbar />
      <main className="flex-grow flex items-center justify-center px-4 py-24">
        <m.div
          className="text-center max-w-md"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        >
          <p className="t-eyebrow text-maroon-600 mb-3">404</p>
          <h1 className="t-h2 text-maroon-900 mb-3">This page could not be found</h1>
          <p className="t-body text-stone-600 mb-8">
            The link may be mistyped or out of date. Our full range of Viboothi, sandal and pooja products is on the home page.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="btn-sky rounded-md px-6 py-3 font-semibold">Go to home page</Link>
            <Link to="/#products" className="rounded-md px-6 py-3 font-semibold border-2 border-amber-300 text-maroon-800 bg-white hover:bg-amber-50 transition-colors">
              Browse products
            </Link>
          </div>
        </m.div>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}

export default NotFoundPage;
