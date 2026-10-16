import { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { EASE_OUT, EASE_SOFT } from './motion-tokens';
import { useSiteReady } from '../lib/ready';

const SLIDE_COUNT = 5;
const AUTOPLAY_MS = 6000;
const slideSrc = (i) => `/images/banner${i + 1}.webp`;
const slideSrcSet = (i) => `/images/banner${i + 1}-960.webp 960w, /images/banner${i + 1}.webp 1920w`;
// Full-bleed below lg; inset and capped at max-w-7xl (1280px) from lg up.
const SLIDE_SIZES = '(min-width: 1024px) min(1280px, calc(100vw - 4rem)), 100vw';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const Hero = () => {
  const ready = useSiteReady();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = (index, dir = index > currentSlide ? 1 : -1) => {
    setDirection(dir);
    setCurrentSlide((index + SLIDE_COUNT) % SLIDE_COUNT);
  };

  // Restarting the timeout on every slide change also resets it after a manual click.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => {
      if (!document.hidden) {
        setDirection(1);
        setCurrentSlide((s) => (s + 1) % SLIDE_COUNT);
      }
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [currentSlide]);

  return (
    <section id="home" className="relative w-full h-auto lg:px-8 lg:pt-8" aria-roledescription="carousel" aria-label="Featured banners">
      <h1 className="sr-only">Palani Kumarran Vilas — Viboothi, Sandalwood & Pooja Products Since 1940</h1>
      <m.div
        className="relative w-full overflow-hidden lg:rounded-lg lg:max-w-7xl lg:mx-auto bg-amber-100"
        style={{ aspectRatio: '1920 / 900' }}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={ready ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        {/* Slides glide in from the side they come from and settle from a slight zoom. */}
        <AnimatePresence initial={false} custom={direction}>
          <m.img
            key={currentSlide}
            custom={direction}
            src={slideSrc(currentSlide)}
            srcSet={slideSrcSet(currentSlide)}
            sizes={SLIDE_SIZES}
            alt={`Palani Kumarran Vilas — banner ${currentSlide + 1}`}
            width={1920}
            height={900}
            className="absolute inset-0 w-full h-full object-cover"
            fetchPriority={currentSlide === 0 ? 'high' : 'low'}
            variants={{
              enter: (dir) => ({ opacity: 0, x: `${dir * 6}%`, scale: 1.06 }),
              center: { opacity: 1, x: '0%', scale: 1 },
              exit: (dir) => ({ opacity: 0, x: `${dir * -4}%`, scale: 1 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 1, ease: EASE_SOFT }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) goTo(currentSlide + 1, 1);
              else if (info.offset.x > 50) goTo(currentSlide - 1, -1);
            }}
          />
        </AnimatePresence>

        {/* Subtle bottom vignette only */}
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>

        <m.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => goTo(currentSlide - 1, -1)}
          className="absolute left-1 md:left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Previous slide"
        >
          <svg className="w-7 h-7 md:w-10 md:h-10 drop-shadow" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </m.button>

        <m.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => goTo(currentSlide + 1, 1)}
          className="absolute right-1 md:right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Next slide"
        >
          <svg className="w-7 h-7 md:w-10 md:h-10 drop-shadow" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </m.button>

        {/* Indicators: the visible bar is small, the tap target is not */}
        <div className="absolute bottom-0.5 md:bottom-3 left-0 right-0 flex justify-center z-20">
          {Array.from({ length: SLIDE_COUNT }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              className="p-2 group focus-visible:outline-none"
              aria-label={`Show banner ${index + 1}`}
              aria-current={index === currentSlide ? 'true' : undefined}
            >
              <span
                className={`block h-1 md:h-1.5 rounded-[1px] transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-white ${
                  index === currentSlide ? 'bg-white w-4 md:w-6' : 'bg-white/50 w-2 md:w-3'
                }`}
              />
            </button>
          ))}
        </div>
      </m.div>
    </section>
  );
};

export default Hero;
