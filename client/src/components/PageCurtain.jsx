import { m } from 'motion/react';
import { EASE_IN_OUT } from './motion-tokens';

const DURATION = 0.6;

/**
 * The curtain between pages. When a page leaves, a maroon panel rises from the
 * bottom to cover it, with the logo in the middle; when the next page arrives,
 * the same panel lifts away upwards. Rendered inside each page's presence
 * wrapper (root.jsx), so AnimatePresence waits for the cover before swapping.
 */
const PageCurtain = ({ arrival = true }) => (
  <>
    {/* Covers the page as it leaves */}
    <m.div
      aria-hidden="true"
      className="fixed inset-0 z-[95] grid place-items-center bg-[#4a1610] pointer-events-none"
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: DURATION, ease: EASE_IN_OUT }}
    >
      <m.img
        src="/images/logo_foot.webp"
        alt=""
        width={400}
        height={143}
        className="h-12 sm:h-14 w-auto"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 0, y: 12 }}
        exit={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: DURATION * 0.55 } }}
      />
    </m.div>

    {/* Lifts off the page as it arrives (not rendered on the first load, so the
        server-rendered page is never covered) */}
    {arrival && (
    <m.div
      aria-hidden="true"
      className="fixed inset-0 z-[95] grid place-items-center bg-[#4a1610] pointer-events-none"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: DURATION, ease: EASE_IN_OUT, delay: 0.1 } }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0 } }}
    >
      <m.img
        src="/images/logo_foot.webp"
        alt=""
        width={400}
        height={143}
        className="h-12 sm:h-14 w-auto"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 0, y: -12, transition: { duration: 0.3 } }}
      />
    </m.div>
    )}
  </>
);

export default PageCurtain;
