import { useRef } from 'react';
import { m, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { EASE_OUT, EASE_IN_OUT, VIEWPORT } from './motion-tokens';

/*
  The legacy as one composition with a clear hierarchy: the founder's own
  photograph leads, with the family's methods and the brand's registered trade
  mark beside it. Everything shown is real and verifiable.
*/

const INK = 'var(--color-ink)';

const Legacy = () => (
  <section id="legacy" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50 to-amber-100 relative overflow-hidden">
    {/* Decorative background elements */}
    <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
      <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-amber-700 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-64 h-64 rounded-full bg-amber-500 blur-3xl"></div>
    </div>

    <div className="max-w-7xl mx-auto relative z-10">
      <m.div
        className="text-center mb-14 lg:mb-20"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14 } } }}
      >
        <h2 className="t-h2 text-maroon-800 mb-4 overflow-hidden pb-[0.08em]">
          <m.span className="inline-block" variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } } }}>
            Legacy
          </m.span>
        </h2>

        {/* Ribbon badge image: settles in like a seal being placed */}
        <m.div
          className="flex justify-center mb-6"
          variants={{
            hidden: { opacity: 0, scale: 0.82, rotate: -8 },
            show: { opacity: 1, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 140, damping: 16 } },
          }}
        >
          <img
            src="/images/85_years.webp"
            alt="85 Years of Excellence"
            width={600}
            height={425}
            loading="lazy"
            decoding="async"
            className="h-40 sm:h-56 w-auto mx-auto hover:scale-105 transition-transform duration-500"
          />
        </m.div>

        <m.div
          className="w-16 h-0.5 bg-accent-500 mx-auto mb-6 origin-center"
          variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.7, ease: EASE_OUT } } }}
        ></m.div>
        <m.p
          className="t-body text-stone-600 max-w-2xl mx-auto"
          variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } } }}
        >
          Discover the heritage of Kumarran Vilas, a story of tradition passed down through generations.
        </m.p>
      </m.div>

      <ol className="grid gap-4 sm:gap-5 lg:gap-6 md:grid-cols-2 lg:grid-cols-12" aria-label="Our legacy">
        <FeatureCard />
        <SideCard
          className="lg:col-span-5"
          tone="var(--color-paper-warm)"
          figure="3"
          figureNote="Generations of one family"
          title="Traditional Methods"
          description="Our products are prepared for pooja and religious use following methods passed down through the founding family, with quality norms followed at every production stage."
          proof="Today · K.S.G. Gnanasekaran & K.S.G. Palanikumar"
          tagline="Ancient methods preserved"
          plate={<HeritagePack />}
        />
        <SideCard
          className="lg:col-span-5"
          tone="var(--color-paper)"
          figure="All India"
          figureNote="Delivered to every state"
          title="Trusted Nationwide"
          description="Trusted by generations of devotees, temples, and pooja item sellers, with all-India delivery supporting both retail and wholesale supply."
          proof="Regd. trade mark No. 254739 · GSTIN 33AIOPG7435M1ZV"
          tagline="Retail & wholesale, pan-India"
          plate={<TrademarkSeal />}
        />
      </ol>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Shared motion and pieces                                            */
/* ------------------------------------------------------------------ */

const cardIn = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};
const unveil = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE_IN_OUT, delay: 0.1 } },
};
const textIn = (delay) => ({
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay } },
});
const barIn = (delay) => ({
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.8, ease: EASE_OUT, delay } },
});

const cardSurface =
  'group relative h-full overflow-hidden rounded-[4px] ring-1 ring-ink/10 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_1px_0_rgba(74,22,16,0.05),0_28px_50px_-26px_rgba(74,22,16,0.5)]';

// Digits roll up like an odometer to their value; words simply rise in.
const Figure = ({ value, size, delay = 0.3 }) => {
  const isNumber = /^\d+$/.test(value);
  const cls = `font-[family-name:var(--font-display)] font-bold tracking-[-0.045em] tabular-nums ${size}`;
  if (!isNumber) {
    return (
      <m.p variants={textIn(delay)} className={`${cls} leading-[0.95]`} style={{ color: INK }}>
        {value}
      </m.p>
    );
  }
  return (
    <p className={`${cls} leading-none flex`} style={{ color: INK }}>
      <span className="sr-only">{value}</span>
      {value.split('').map((d, i) => (
        <span key={i} aria-hidden="true" className="relative inline-block h-[1em] overflow-hidden">
          <m.span
            className="flex flex-col"
            variants={{
              hidden: { y: '0%' },
              show: { y: `${-Number(d) * 10}%`, transition: { duration: 1.4, ease: EASE_OUT, delay: delay + i * 0.12 } },
            }}
          >
            {'0123456789'.split('').map((n) => (
              <span key={n} className="block h-[1em] leading-none">{n}</span>
            ))}
          </m.span>
        </span>
      ))}
    </p>
  );
};

const Bar = ({ delay }) => (
  <m.span variants={barIn(delay)} aria-hidden="true" className="block h-[3px] w-12 origin-left bg-gold-line" />
);

const Proof = ({ proof, tagline, delay }) => (
  <m.div variants={textIn(delay)} className="mt-6">
    <p className="text-[13px] leading-snug font-semibold" style={{ color: INK }}>{proof}</p>
    <p className="mt-1 text-[13px] text-muted">{tagline}</p>
  </m.div>
);

/* ------------------------------------------------------------------ */
/* Card A: the founder, leading the composition                        */
/* ------------------------------------------------------------------ */
const FeatureCard = () => (
    <m.li
      className="md:col-span-2 lg:col-span-7 lg:row-span-2"
      variants={cardIn}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      <article className={`${cardSurface} grid sm:grid-cols-2 bg-paper`}>
        {/* The founder's photograph, kept modest: an oval cameo on a cream plate */}
        <m.div variants={unveil} className="relative flex flex-col items-center justify-center bg-paper-deep px-6 py-8 sm:py-10">
          <div className="relative w-[50%] max-w-[200px] sm:w-[62%] sm:max-w-[260px] aspect-[4/5]">
            <div aria-hidden="true" className="absolute -inset-[7px] rounded-[50%] border border-gold-line" />
            <m.img
              src="/images/founder.webp"
              alt="Thiru. K. Sivagnana Nadar, founder of Palani Kumarran Vilas, in a studio portrait"
              width={768}
              height={896}
              loading="lazy"
              decoding="async"
              variants={{ hidden: { scale: 0.92, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { duration: 1.2, ease: EASE_OUT, delay: 0.25 } } }}
              className="absolute inset-0 h-full w-full rounded-[50%] object-cover object-[50%_20%] grayscale sepia-[0.3] contrast-[1.05] opacity-95"
            />
          </div>
          <m.p variants={textIn(0.6)} className="mt-6 text-center text-[12.5px] font-semibold leading-snug" style={{ color: INK }}>
            Thiru. K. Sivagnana Nadar
            <span className="block font-normal text-muted">Founder, 1940</span>
          </m.p>
        </m.div>

        {/* The chapter */}
        <div className="flex flex-col sm:justify-center p-6 sm:p-8 lg:p-12">
          <Figure value="1940" size="text-[clamp(3.75rem,13vw,6.25rem)] sm:text-[clamp(4rem,7vw,6.25rem)]" delay={0.35} />
          <m.p variants={textIn(0.45)} className="mt-2 text-[13px] font-semibold text-muted">The year it all began</m.p>
          <div className="mt-6"><Bar delay={0.6} /></div>
          <m.h3 variants={textIn(0.55)} className="mt-5 text-[1.5rem] sm:text-[1.75rem] font-bold leading-tight" style={{ color: INK }}>
            Founded in 1940
          </m.h3>
          <m.p variants={textIn(0.62)} className="mt-3 text-[1rem] lg:text-[1.0625rem] leading-relaxed text-stone-700">
            &ldquo;Palani Kumaran Vilas Viboothi Store&rdquo; was established in 1940 by (late) Thiru. K. Sivagnana Nadar.
          </m.p>
          <Proof proof="Founder · Thiru. K. Sivagnana Nadar" tagline="85+ years of excellence" delay={0.7} />
        </div>
      </article>
    </m.li>
);

/* ------------------------------------------------------------------ */
/* Cards B and C: the figure and a real object side by side            */
/* ------------------------------------------------------------------ */
const SideCard = ({ className = '', tone, figure, figureNote, title, description, proof, tagline, plate }) => (
  <m.li className={className} variants={cardIn} initial="hidden" whileInView="show" viewport={VIEWPORT}>
    <article className={`${cardSurface} flex flex-col p-5 sm:p-6 lg:p-7`} style={{ background: tone }}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 pt-1">
          <Figure value={figure} size="text-[clamp(2.75rem,11vw,3.75rem)] lg:text-[3.5rem]" />
          <m.p variants={textIn(0.4)} className="mt-2 text-[13px] font-semibold text-muted">{figureNote}</m.p>
        </div>
        <m.div
          variants={unveil}
          className="relative shrink-0 w-28 sm:w-32 lg:w-36 aspect-square rounded-[3px] overflow-hidden ring-1 ring-ink/10"
        >
          {plate}
        </m.div>
      </div>

      <div className="mt-5"><Bar delay={0.5} /></div>
      <m.h3 variants={textIn(0.5)} className="mt-4 text-[1.375rem] font-bold leading-tight" style={{ color: INK }}>{title}</m.h3>
      <m.p variants={textIn(0.56)} className="mt-2.5 text-[0.9375rem] leading-relaxed text-stone-700 flex-1">{description}</m.p>
      <Proof proof={proof} tagline={tagline} delay={0.62} />
    </article>
  </m.li>
);

/* ---------- Plate: the real pack, still printed with his portrait ---------- */
const HeritagePack = () => (
  <div className="absolute inset-0 grid place-items-center bg-paper-deep">
    <img
      src="/images/specialvibuthi/01.webp"
      alt="The Special Quality Javvathu Scented Viboothi pack, printed with the founder's portrait"
      width={350}
      height={350}
      loading="lazy"
      decoding="async"
      className="h-[80%] w-auto object-contain -rotate-3 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-0 group-hover:scale-[1.05]"
    />
  </div>
);

/* ---------- Plate: a seal drawn from the registered trade mark ---------- */
const TrademarkSeal = () => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 40]);
  const ringText = 'PALANI KUMARRAN VILAS · REGD. TRADE MARK No. 254739 · ';

  return (
    <div ref={ref} className="absolute inset-0 grid place-items-center bg-paper-deep">
      <svg viewBox="0 0 200 200" className="h-[86%] w-auto" role="img" aria-label="Seal: Palani Kumarran Vilas, registered trade mark number 254739, since 1940">
        <defs>
          <path id="seal-ring" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="var(--color-ink)" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="var(--color-medal-gold)" strokeWidth="1" />
        <circle cx="100" cy="100" r="62" fill="none" stroke="var(--color-medal-gold)" strokeWidth="1" />
        {/* The lettering turns slowly with the scroll; the centre stays still */}
        <m.g style={{ rotate, originX: '100px', originY: '100px' }}>
          <text fill="var(--color-gold-pale)" fontSize="11.2" fontWeight="700" letterSpacing="1.6" fontFamily="var(--font-body)">
            <textPath href="#seal-ring">{ringText}</textPath>
          </text>
        </m.g>
        <text x="100" y="92" textAnchor="middle" fill="var(--color-gold-pale)" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="var(--font-body)">SINCE</text>
        <text x="100" y="124" textAnchor="middle" fill="white" fontSize="34" fontWeight="800" letterSpacing="-1" fontFamily="var(--font-display)">1940</text>
        <path d="M78 134 h44" stroke="var(--color-medal-gold)" strokeWidth="1" />
      </svg>
    </div>
  );
};

export default Legacy;
