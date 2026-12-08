import FitText from './FitText';
import { SITE } from '../config/site.js';

const NAME = 'KUMARRAN VILAS';

// Widest-line width / font size for the self-hosted Plus Jakarta Sans at weight
// 700 with -0.045em tracking (measured by scripts/measure-fit-ratios.mjs).
const RATIO_ONE_LINE = 8.07;
const RATIO_TWO_LINE = 5.42;

// Each letter rises out of its own line's mask. Pure CSS (index.css), so it
// plays on the server-rendered page without waiting for JavaScript.
const Letters = ({ line, offset }) =>
  line.split('').map((ch, i) => (
    <span
      key={`${ch}-${i}`}
      className="letter-rise"
      style={{ '--d': `${0.05 + (offset + i) * 0.035}s` }}
    >
      {ch === ' ' ? ' ' : ch}
    </span>
  ));

/**
 * The shop's name set as wide as the screen: one line on desktop, two stacked
 * lines on phones so the letters stay large. It is the page's one <h1>; the
 * full descriptive heading is available to assistive tech and search engines.
 */
const NameBand = () => {
  const [first, second] = NAME.split(' ');
  const typeClass = 'font-[family-name:var(--font-display)] font-bold leading-[0.86] tracking-[-0.045em] text-maroon-800';
  const lineClass = 'overflow-hidden pb-[0.05em]';

  return (
    <h1 className="px-4 sm:px-6 lg:px-8 pt-5 pb-4 lg:pt-6 lg:pb-6 select-none">
      <span className="sr-only">{SITE.brandName} — Viboothi, Sandal and Pooja Products from Palani Since {SITE.foundingYear}</span>
      <span aria-hidden="true" className="block lg:max-w-7xl lg:mx-auto">
        {/* Phones and tablets: two lines */}
        <span className="block lg:hidden">
          <FitText
            lines={[first, second]}
            fallback="22vw"
            ratio={RATIO_TWO_LINE}
            className={typeClass}
            lineClassName={lineClass}
            renderLine={(line, i) => <Letters line={line} offset={i === 0 ? 0 : first.length} />}
          />
        </span>
        {/* Desktop: one line */}
        <span className="hidden lg:block">
          <FitText
            lines={[NAME]}
            fallback="12vw"
            ratio={RATIO_ONE_LINE}
            className={typeClass}
            lineClassName={lineClass}
            renderLine={(line) => <Letters line={line} offset={0} />}
          />
        </span>
      </span>
    </h1>
  );
};

export default NameBand;
