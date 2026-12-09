import { m, useReducedMotion } from 'motion/react';
import { EASE_IN_OUT } from './motion-tokens';
import Waves from './Waves';

// Shorter than the loading screen's slide: the page curtain is on screen for well under half a second.
const DURATION = 0.42;

const Face = () => (
  <>
    <Waves className="curtain-waves" />
    <span className="relative font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-white sm:text-2xl">KUMARRAN VILAS</span>
  </>
);

/**
 * The curtain between pages, in the pack blue with the same wave motif as the loading screen.
 * When a page leaves, a blue panel rises from the bottom to cover it; when the next page arrives,
 * the panel lifts away upwards. Rendered inside each page's presence wrapper (root.jsx), so
 * AnimatePresence waits for the cover before swapping. With reduced motion there is no wipe and no
 * waves: a short fade of a static blue panel.
 */
const PageCurtain = ({ arrival = true }) => {
  const reduce = useReducedMotion();
  const cover = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 0 }, exit: { opacity: 1, transition: { duration: 0.15 } } }
    : {
        initial: { clipPath: 'inset(100% 0% 0% 0%)' },
        animate: { clipPath: 'inset(100% 0% 0% 0%)' },
        exit: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: DURATION, ease: EASE_IN_OUT } },
      };
  const lift = reduce
    ? { initial: { opacity: 1 }, animate: { opacity: 0, transition: { duration: 0.15 } }, exit: { opacity: 0, transition: { duration: 0 } } }
    : {
        initial: { clipPath: 'inset(0% 0% 0% 0%)' },
        animate: { clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: DURATION, ease: EASE_IN_OUT, delay: 0.05 } },
        exit: { clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0 } },
      };
  return (
    <>
      <m.div aria-hidden="true" className="fixed inset-0 z-[95] grid place-items-center overflow-hidden bg-pack-blue-deep pointer-events-none" {...cover}>
        <Face />
      </m.div>
      {/* Lifts off the page as it arrives (not rendered on the first load, so the server-rendered page is never covered) */}
      {arrival && (
        <m.div aria-hidden="true" className="fixed inset-0 z-[95] grid place-items-center overflow-hidden bg-pack-blue-deep pointer-events-none" {...lift}>
          <Face />
        </m.div>
      )}
    </>
  );
};

export default PageCurtain;
