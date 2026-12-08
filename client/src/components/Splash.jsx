import { useEffect, useState } from 'react';
import LoadingPage from './LoadingPage';

// The original loading animation (LoadingPage.jsx is the first version, byte for
// byte) and its original sequence: the branded screen plays for 3 s with the
// progress bar filling, then slides out to the left while the site slides in
// from the right (800 ms).
//
// What is different from the original, only so that search engines, speed and
// accessibility are not harmed:
//  - it is an overlay on top of a page that is already fully rendered and
//    visible in the HTML (the original hid the page behind it with aria-hidden);
//  - it plays once per browser session (sessionStorage), never for crawlers,
//    automation or visitors who prefer reduced motion (decided by the inline
//    script in root.jsx, before first paint);
//  - progress is a smooth 3 s fill, because nothing is preloaded any more;
//  - any tap, click or key press skips straight to the slide-out, so input is
//    never blocked; a failsafe removes it even if something goes wrong.
// HOLD_MS: how long the loader holds before sliding out (the original 3 s).
// TODO(owner): may be shortened to about 2000 before launch; it is the only
// number to change, the progress bar and slide-out follow it.
const HOLD_MS = 3000;
const SLIDE_MS = 800;

const Splash = () => {
  const [phase, setPhase] = useState('off'); // off | show | out
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('splash')) return undefined;
    setPhase('show');

    // The 3 s clock runs from the start of navigation (not from when React mounts), so a slow
    // phone does not wait extra for the script to load.
    let frame;
    let finished = false;
    const tick = (now) => {
      const p = Math.min(100, (now / HOLD_MS) * 100);
      setProgress(p);
      if (p < 100 && !finished) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const timers = [];
    const slideOut = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      setProgress(100);
      setPhase('out');
      // the gold cover goes now; the overlay itself carries the slide-out
      root.classList.remove('splash');
      root.classList.add('splash-slide');
      timers.push(setTimeout(() => {
        setPhase('off');
        root.classList.remove('splash-slide');
      }, SLIDE_MS));
    };
    timers.push(setTimeout(slideOut, Math.max(0, HOLD_MS - performance.now())));
    // Failsafe: whatever happens, the overlay is gone after this.
    timers.push(setTimeout(() => {
      setPhase('off');
      root.classList.remove('splash', 'splash-slide');
    }, Math.max(0, HOLD_MS - performance.now()) + SLIDE_MS + 1500));
    const skip = () => slideOut();
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  if (phase === 'off') return null;
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-black transition-transform duration-800 ease-in-out ${
        phase === 'out' ? '-translate-x-full pointer-events-none' : 'translate-x-0'
      }`}
    >
      <LoadingPage progress={progress} />
    </div>
  );
};

export default Splash;
