import { Link } from 'react-router';
import { notFoundMeta } from '../lib/seo.js';

export function meta() {
  return notFoundMeta();
}

// Used for the prerendered /404 page (served with a real 404 status by the
// host, see vercel.json) and for client-side navigation to an unknown path.
export default function NotFound() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center bg-amber-50 px-4 py-24">
      <div className="max-w-md text-center">
        <p className="t-eyebrow mb-3 text-maroon-600">404</p>
        <h1 className="t-h2 mb-3 text-maroon-900">This page could not be found</h1>
        <p className="t-body mb-8 text-stone-600">
          The link may be mistyped or out of date. Our full range of Viboothi, sandal and pooja products is on the products page.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-sky rounded-md px-6 py-3 font-semibold">Go to the home page</Link>
          <Link to="/products" className="rounded-md border-2 border-amber-300 bg-white px-6 py-3 font-semibold text-maroon-800 transition-colors hover:bg-amber-50">
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
