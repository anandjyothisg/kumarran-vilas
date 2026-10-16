import { m } from 'motion/react';
import FitText from './FitText';
import { EASE_OUT } from './motion-tokens';
import { useSiteReady } from '../lib/ready';

const NAME = 'KUMARRAN VILAS';

// Each letter rises out of its own line's mask when the site appears.
const Letters = ({ line, offset, ready }) =>
  line.split('').map((ch, i) => (
    <m.span
      key={`${ch}-${i}`}
      className="inline-block"
      initial={{ y: '105%' }}
      animate={ready ? { y: '0%' } : undefined}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.05 + (offset + i) * 0.035 }}
    >
      {ch === ' ' ? ' ' : ch}
    </m.span>
  ));

/**
 * The shop's name set as wide as the screen: one line on desktop, two stacked
 * lines on phones so the letters stay large.
 */
const NameBand = () => {
  const ready = useSiteReady();
  const [first, second] = NAME.split(' ');
  const typeClass = 'font-[family-name:var(--font-display)] font-bold leading-[0.86] tracking-[-0.045em] text-maroon-800';
  const lineClass = 'overflow-hidden pb-[0.05em]';

  return (
    <div aria-hidden="true" className="px-4 sm:px-6 lg:px-8 pt-5 pb-4 lg:pt-6 lg:pb-6 select-none">
      <div className="lg:max-w-7xl lg:mx-auto">
        {/* Phones and tablets: two lines */}
        <div className="lg:hidden">
          <FitText
            lines={[first, second]}
            fallback="22vw"
            className={typeClass}
            lineClassName={lineClass}
            renderLine={(line, i) => <Letters line={line} offset={i === 0 ? 0 : first.length} ready={ready} />}
          />
        </div>
        {/* Desktop: one line */}
        <div className="hidden lg:block">
          <FitText
            lines={[NAME]}
            fallback="12vw"
            className={typeClass}
            lineClassName={lineClass}
            renderLine={(line) => <Letters line={line} offset={0} ready={ready} />}
          />
        </div>
      </div>
    </div>
  );
};

export default NameBand;
