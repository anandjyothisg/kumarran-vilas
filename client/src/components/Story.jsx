import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { m, animate, useInView, useReducedMotion } from 'motion/react';
import { EASE_OUT, VIEWPORT } from './motion-tokens';

const INK = 'var(--color-ink)';

/*
  Our Story as an editorial chapter on ivory paper: the story set beside a
  heading that holds while you read, and the four figures that sum it up.
*/
const Story = () => (
  <section id="story" aria-labelledby="story-title" className="bg-paper py-24 lg:py-36 px-4 sm:px-6 lg:px-8 overflow-hidden">
    <div className="max-w-7xl mx-auto">
      {/* ---------- Heading ---------- */}
      <m.div
        className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-end"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
      >
        <h2
          id="story-title"
          className="lg:col-span-7 font-[family-name:var(--font-display)] font-bold leading-[0.92] tracking-[-0.04em] text-[clamp(3rem,10vw,6.5rem)] overflow-hidden pb-[0.06em]"
          style={{ color: INK }}
        >
          <m.span
            className="block"
            variants={{ hidden: { y: '105%' }, show: { y: '0%', transition: { duration: 1, ease: EASE_OUT } } }}
          >
            Our Story
          </m.span>
        </h2>
        <m.p
          className="lg:col-span-5 lg:pb-3 text-[1.25rem] sm:text-[1.5rem] leading-snug text-stone-700 max-w-[30ch]"
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } } }}
        >
          The journey of Kumarran Vilas is a tale of tradition, purity, and devotion.
        </m.p>
      </m.div>

      {/* ---------- The story ---------- */}
      <div className="mt-16 lg:mt-24 grid lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <m.h3
              className="font-[family-name:var(--font-display)] font-bold leading-[1] tracking-[-0.035em] text-[clamp(2.25rem,6vw,4rem)]"
              style={{ color: INK }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.9, ease: EASE_OUT }}
            >
              A Legacy Since 1940
            </m.h3>
            <m.span
              aria-hidden="true"
              className="mt-6 block h-[3px] w-14 origin-left bg-gold-line"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.2 }}
            />
          </div>
        </div>

        <m.div
          className="lg:col-span-7 space-y-6 text-stone-800"
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
        >
          <m.p variants={para} className="text-[1.1875rem] sm:text-[1.3125rem] leading-[1.65] text-stone-900">
            &ldquo;Palani Kumaran Vilas Viboothi Store&rdquo; was established in 1940 by (late) Thiru. K. Sivagnana Nadar. The pooja products we manufacture —{' '}
            <P to="/viboothi">Viboothi</P>, <P to="/products/special-sandal-scented-powder">Sandal Scented Pooja Powder</P>,{' '}
            <P to="/products/sandal-scented-tablets">Sandal Scented Pooja Tablets</P>, <P to="/products/sandal-scented-balls-idly-villai">Thattu Villai (Idly Kalabam)</P>,{' '}
            <P to="/products/javvathu-powder">Javvathu Powder</P>, <P to="/products/dasangam-dhoop-powder">Dasangam</P>, Instant Benzoin Sambirani, and{' '}
            <P to="/products/special-panchamirtham">Panchamirtham</P> — have been sent to states across India for over eight decades at a reasonable price and good quality.
          </m.p>
          <m.p variants={para} className="text-[1.0625rem] leading-[1.75]">
            Our products are suited for pooja and religious purposes. At every production and quality-testing stage, our personnel follow quality norms to ensure our goods are pure and consistent.
          </m.p>
          <m.p variants={para} className="text-[1.0625rem] leading-[1.75]">
            Today, under the leadership of the third generation of the founding family, we continue to honor our heritage while serving devotees, temples, and pooja item sellers across the country.{' '}
            <P to="/about">Read the full story</P>.
          </m.p>
        </m.div>
      </div>

      {/* ---------- The figures ---------- */}
      <m.dl
        className="mt-20 lg:mt-28 grid grid-cols-2 lg:grid-cols-4 gap-px rounded-[4px] overflow-hidden bg-ink/10 ring-1 ring-ink/10"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
      >
        <Figure value="1940" label="Founded" />
        <Figure value="3rd" label="Generation Family-Run" />
        <Figure value={<CountUp to={85} suffix="+" />} label="Years of Heritage" />
        <Figure value="All-India" label="Delivery" />
      </m.dl>
    </div>
  </section>
);

const para = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

// A product named in the story, linked to its page.
const P = ({ to, children }) => (
  <Link
    to={to}
    className="font-semibold text-ink underline decoration-gold-line decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-ink-hover hover:decoration-ink-hover"
  >
    {children}
  </Link>
);

const Figure = ({ value, label }) => (
  // label (dt) comes first in the markup; the figure is shown above it
  <m.div
    className="flex flex-col-reverse justify-end bg-paper-cream px-4 py-6 sm:px-8 sm:py-10 min-w-0"
    variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } } }}
  >
    <dt className="mt-3 text-sm sm:text-[0.9375rem] font-semibold text-muted">{label}</dt>
    <dd className="font-[family-name:var(--font-display)] font-bold leading-none tracking-[-0.04em] text-[clamp(1.75rem,6.6vw,3.75rem)] tabular-nums whitespace-nowrap" style={{ color: INK }}>
      {value}
    </dd>
  </m.div>
);

// Counts up once when it scrolls into view.
const CountUp = ({ to, suffix = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  // Always starts at 0 so the server HTML and the first client render agree;
  // visitors who prefer reduced motion jump straight to the final value.
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) {
      setN(to);
      return undefined;
    }
    if (!inView) return undefined;
    const controls = animate(0, to, { duration: 1.6, ease: EASE_OUT, onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
};

export default Story;
