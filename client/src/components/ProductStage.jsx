import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { m, AnimatePresence, useReducedMotion } from 'motion/react';
import { products, titleCase } from '../data/products';
import { EASE_OUT } from './motion-tokens';

const AUTOPLAY_MS = 3600;

// Only products with a transparent cut-out photo go on stage, so each one
// stands freely on the pedestal in the light.
const STAGED = products.filter((p) => p.stage);

// Measured on stagebg.webp (1600x814), in % of its width / height:
// lamp lenses at (31%, 18%) and (69%, 18%); pedestal top centred at (50.5%, 69%).
// Each beam leaves the face of its lens and widens over the product, fading
// out just above the pedestal.
const BEAMS = [
  'polygon(29.4% 20.2%, 32.6% 17%, 58% 59%, 42.5% 63%)',
  'polygon(67.4% 17%, 70.6% 20.2%, 58.5% 63%, 43% 59%)',
];

/**
 * The spotlight stage: one cut-out product at a time on the pedestal, lit by
 * the two lamps. Tapping the product opens its page.
 */
const ProductStage = () => {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [lightsOn, setLightsOn] = useState(false);
  const stageRef = useRef(null);

  const product = STAGED[index];

  // Autoplay only while the stage is on screen; the lights come up the first time.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLightsOn(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const t = setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % STAGED.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [inView, reduce]);

  return (
    <section aria-labelledby="stage-title" className="relative bg-[#140604] overflow-hidden">
      <h2 id="stage-title" className="sr-only">Our products in the spotlight</h2>

      {/* Phones get a taller window onto the stage, magnified around the pedestal;
          everything inside is sized in % of the stage, so it all scales together. */}
      <div ref={stageRef} className="relative w-full overflow-hidden aspect-[4/3] md:aspect-[1600/814]">
        <div
          className="absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-[55%] md:-translate-y-1/2 scale-[1.6] md:scale-100"
          style={{ aspectRatio: '1600 / 814' }}
        >
          <img
            src="/images/stagebg.webp"
            alt=""
            width={1600}
            height={814}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Darkness everywhere except the lamps and the pedestal */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 30% 48% at 50.5% 58%, rgba(20,6,4,0) 0%, rgba(20,6,4,0.08) 50%, rgba(20,6,4,0.45) 100%)',
            }}
          />

          {/* The two beams, re-lit for every product */}
          <AnimatePresence initial={false}>
            {lightsOn &&
              BEAMS.map((clip, i) => (
                <m.div
                  key={`${product.id}-${i}`}
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none mix-blend-screen blur-[2px]"
                  style={{
                    clipPath: clip,
                    background: 'linear-gradient(to bottom, rgba(255,247,226,0.8) 18%, rgba(255,238,196,0.45) 45%, rgba(255,236,190,0.12) 63%)',
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: reduce ? 1 : [0, 1, 0.6, 1] }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.7, times: [0, 0.35, 0.55, 1], delay: i * 0.08 }}
                />
              ))}
          </AnimatePresence>

          {/* Pool of light on the pedestal top */}
          <m.div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{ background: 'radial-gradient(ellipse 13% 4.5% at 50.5% 69.5%, rgba(255,222,160,0.5), rgba(255,222,160,0) 100%)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: lightsOn ? 1 : 0 }}
            transition={{ duration: 1.2, delay: 0.4 }}
          />

          {/* The product, standing on the pedestal top */}
          <div className="absolute top-1/2 left-[50.5%] w-[17.8%] -translate-x-1/2 -translate-y-[34%]">
            <div className="relative w-full aspect-square flex items-end justify-center pb-[9%]">
              <AnimatePresence mode="wait" initial={false}>
                <m.img
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  src={product.stage}
                  alt={titleCase(product.name)}
                  decoding="async"
                  className="w-[81%] aspect-square object-contain object-bottom drop-shadow-[0_14px_16px_rgba(0,0,0,0.5)] cursor-pointer"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.55, ease: EASE_OUT }}
                />
              </AnimatePresence>
            </div>
          </div>

          {/* Blackout that lifts with a flicker, like stage lights coming up */}
          <m.div
            aria-hidden="true"
            className="absolute inset-0 bg-[#0b0302] pointer-events-none"
            initial={{ opacity: 1 }}
            animate={{ opacity: lightsOn ? (reduce ? 0 : [1, 0.35, 0.85, 0.1, 0]) : 1 }}
            transition={{ duration: 1.4, times: [0, 0.25, 0.4, 0.7, 1] }}
          />
        </div>
      </div>

      {/* Keyboard and screen-reader access to the product on stage */}
      <Link to={`/product/${product.id}`} className="sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:left-1/2 focus:-translate-x-1/2 focus:bg-[#f7c22e] focus:text-[#2a0c07] focus:px-4 focus:py-2 focus:rounded-[3px] focus:font-semibold">
        View {titleCase(product.name)}
      </Link>
    </section>
  );
};

export default ProductStage;
