import { useRef } from 'react';
import { m, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { EASE_OUT, EASE_IN_OUT, VIEWPORT } from './motion-tokens';

/*
  Three cards built only from real, verifiable things: the founder's own
  photograph, the actual pack that still carries his portrait, and the
  registered trade mark and GSTIN printed in the company catalogue.
*/

const PAPER = '#fbf7ee';
const INK = '#4a1610';

const Legacy = () => (
  <section id="legacy" className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-amber-50 to-amber-100 relative overflow-hidden">
    {/* Decorative background elements */}
    <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
      <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-amber-700 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-64 h-64 rounded-full bg-amber-500 blur-3xl"></div>
    </div>

    <div className="max-w-7xl mx-auto relative z-10">
      <div className="text-center mb-14 lg:mb-20">
        <h2 className="t-h2 text-maroon-800 mb-4">
          Legacy
        </h2>

        {/* Ribbon badge image */}
        <div className="flex justify-center mb-6">
          <img
            src="/images/85_years.webp"
            alt="85 Years of Excellence"
            width={600}
            height={425}
            loading="lazy"
            decoding="async"
            className="h-40 sm:h-56 w-auto mx-auto hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="w-16 h-0.5 bg-accent-500 mx-auto mb-6"></div>
        <p className="t-body text-stone-600 max-w-2xl mx-auto">
          Discover the heritage of Kumarran Vilas, a story of tradition passed down through generations.
        </p>
      </div>

      <m.ol
        className="grid gap-6 md:gap-5 lg:gap-8 md:grid-cols-3 items-stretch"
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.16 } } }}
        aria-label="Our legacy"
      >
        <Card
          figure="1940"
          figureNote="The year it all began"
          title="Founded in 1940"
          description={'"Palani Kumaran Vilas Viboothi Store" was established in 1940 by (late) Thiru. K. Sivagnana Nadar.'}
          proof="Founder · Thiru. K. Sivagnana Nadar"
          tagline="85+ years of excellence"
          media={<FounderPortrait />}
        />
        <Card
          figure="3"
          figureNote="Generations of one family"
          title="Traditional Methods"
          description="Our products are prepared for pooja and religious use following methods passed down through the founding family, with quality norms followed at every production stage."
          proof="Today · K.S.G. Gnanasekaran & K.S.G. Palanikumar"
          tagline="Ancient methods preserved"
          media={<HeritagePack />}
        />
        <Card
          figure="All India"
          figureNote="Delivered to every state"
          title="Trusted Nationwide"
          description="Trusted by generations of devotees, temples, and pooja item sellers, with all-India delivery supporting both retail and wholesale supply."
          proof="Regd. trade mark No. 254739 · GSTIN 33AIOPG7435M1ZV"
          tagline="Retail & wholesale, pan-India"
          media={<TrademarkSeal />}
        />
      </m.ol>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */

const card = {
  hidden: { opacity: 0, y: 48 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};
const unveil = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE_IN_OUT, delay: 0.15 } },
};
const foil = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: EASE_OUT, delay: 0.55 } },
};
const textIn = (delay) => ({
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay } },
});

const Card = ({ figure, figureNote, title, description, proof, tagline, media }) => (
  <m.li variants={card} className="h-full">
    <article
      className="group relative h-full flex flex-col p-2.5 rounded-[6px] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_1px_0_rgba(74,22,16,0.06),0_10px_30px_-18px_rgba(74,22,16,0.35)] hover:-translate-y-1 hover:shadow-[0_1px_0_rgba(74,22,16,0.06),0_28px_50px_-24px_rgba(74,22,16,0.45)]"
      style={{ background: PAPER }}
    >
      {/* Certificate frame: a fine inner rule inset from the paper edge */}
      <div className="relative flex-1 flex flex-col rounded-[3px] ring-1 ring-[#4a1610]/15">
        {/* Picture plate */}
        <m.div variants={unveil} className="relative m-2.5 mb-0 aspect-[5/4] rounded-[2px] overflow-hidden bg-[#f1e7d2]">
          {media}
        </m.div>

        <div className="flex-1 flex flex-col px-5 sm:px-6 pt-6 pb-5">
          <m.p
            variants={textIn(0.35)}
            className="font-[family-name:var(--font-display)] font-bold leading-[0.9] tracking-[-0.04em] text-[3.25rem] sm:text-[3.5rem]"
            style={{ color: INK }}
          >
            {figure}
          </m.p>
          <m.p variants={textIn(0.42)} className="mt-1.5 text-[13px] font-semibold text-[#8a6a52]">{figureNote}</m.p>

          {/* Gold foil rule that draws in */}
          <m.span variants={foil} aria-hidden="true" className="mt-5 block h-px w-full origin-left bg-gradient-to-r from-[#c9a24b] via-[#e8cf86] to-[#c9a24b]/0" />

          <m.h3 variants={textIn(0.5)} className="mt-5 text-[1.375rem] font-bold leading-tight" style={{ color: INK }}>{title}</m.h3>
          <m.p variants={textIn(0.56)} className="mt-2.5 text-[0.9375rem] leading-relaxed text-stone-700 flex-1">{description}</m.p>

          <m.div variants={textIn(0.62)} className="mt-6 pt-4 border-t border-dashed border-[#4a1610]/15">
            <p className="text-[12.5px] leading-snug font-semibold" style={{ color: INK }}>{proof}</p>
            <p className="mt-1 text-[12.5px] text-[#8a6a52]">{tagline}</p>
          </m.div>
        </div>
      </div>
    </article>
  </m.li>
);

/* ---------- Plate 1: the founder's photograph, as an oval cameo ---------- */
const FounderPortrait = () => (
  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(70%_80%_at_50%_45%,#f8efdc_0%,#ecdcbc_100%)]">
    <div className="relative h-[86%] aspect-[4/5]">
      <div className="absolute -inset-[6px] rounded-[50%] border border-[#c9a24b]" />
      <img
        src="/images/founder.webp"
        alt="Thiru. K. Sivagnana Nadar, founder of Palani Kumarran Vilas, in a studio portrait"
        width={768}
        height={896}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full rounded-[50%] object-cover object-top grayscale sepia-[0.25] contrast-[1.05] transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
      />
    </div>
  </div>
);

/* ---------- Plate 2: the real pack, still printed with his portrait ---------- */
const HeritagePack = () => (
  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(70%_80%_at_50%_40%,#f8efdc_0%,#ecdcbc_100%)]">
    <img
      src="/images/specialvibuthi/01.webp"
      alt="The Special Quality Javvathu Scented Viboothi pack, printed with the founder's portrait"
      width={350}
      height={350}
      loading="lazy"
      decoding="async"
      className="h-[74%] w-auto object-contain drop-shadow-[0_18px_18px_rgba(74,22,16,0.28)] -rotate-3 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-0 group-hover:scale-[1.04]"
    />
  </div>
);

/* ---------- Plate 3: a seal drawn from the registered trade mark ---------- */
const TrademarkSeal = () => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 40]);
  const ringText = 'PALANI KUMARRAN VILAS · REGD. TRADE MARK No. 254739 · ';

  return (
    <div ref={ref} className="absolute inset-0 grid place-items-center bg-[radial-gradient(70%_80%_at_50%_45%,#f8efdc_0%,#ecdcbc_100%)]">
      <svg viewBox="0 0 200 200" className="h-[84%] w-auto" role="img" aria-label="Seal: Palani Kumarran Vilas, registered trade mark number 254739, since 1940">
        <defs>
          <path id="seal-ring" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="#4a1610" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="#c9a24b" strokeWidth="1" />
        <circle cx="100" cy="100" r="62" fill="none" stroke="#c9a24b" strokeWidth="1" />
        {/* The lettering turns slowly with the scroll; the centre stays still */}
        <m.g style={{ rotate, originX: '100px', originY: '100px' }}>
          <text fill="#f3dfa6" fontSize="11.2" fontWeight="700" letterSpacing="1.6" fontFamily="var(--font-body)">
            <textPath href="#seal-ring">{ringText}</textPath>
          </text>
        </m.g>
        <text x="100" y="92" textAnchor="middle" fill="#f3dfa6" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="var(--font-body)">SINCE</text>
        <text x="100" y="124" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="800" letterSpacing="-1" fontFamily="var(--font-display)">1940</text>
        <path d="M78 134 h44" stroke="#c9a24b" strokeWidth="1" />
      </svg>
    </div>
  );
};

export default Legacy;
