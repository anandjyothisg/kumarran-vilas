// Shared motion vocabulary. Entrances rise 24px with opacity, once, staggered
// in reading order. MotionConfig reducedMotion="user" (App.jsx) drops the
// travel for visitors who ask for less motion; opacity alone remains.
export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT = [0.76, 0, 0.24, 1];
export const EASE_SOFT = [0.33, 1, 0.68, 1];

export const VIEWPORT = { once: true, margin: '0px 0px -12% 0px' };

export const group = (stagger = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};
