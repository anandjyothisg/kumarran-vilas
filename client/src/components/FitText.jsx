import { useLayoutEffect, useRef } from 'react';

/**
 * Sets display type so its longest line runs exactly from edge to edge of the
 * container, at any screen width.
 *
 * With `ratio` (the widest line's width divided by its font size, measured once
 * for the loaded font; see scripts/measure-fit-ratios.mjs) the size is pure CSS
 * (`calc(100cqw / ratio)`), so the server-rendered page already has the final
 * size: no JavaScript, no layout shift. Without `ratio` it falls back to
 * measuring in the browser.
 *
 * `renderLine` lets callers wrap each line's letters.
 */
const FitText = ({
  lines,
  className = '',
  lineClassName = '',
  fallback = '12vw',
  max = 520,
  ratio,
  renderLine = (line) => line,
}) => {
  const ref = useRef(null);
  const key = lines.join('|');

  useLayoutEffect(() => {
    if (ratio) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const box = el.parentElement;

    const fit = () => {
      const available = box.clientWidth;
      if (!available) return; // hidden at this breakpoint
      el.style.fontSize = '100px';
      const widest = Math.max(...[...el.children].map((line) => line.scrollWidth));
      if (!widest) return;
      el.style.fontSize = `${Math.min(max, (100 * available) / widest)}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [key, max, ratio]);

  const inner = (
    <span
      ref={ref}
      className={`block ${className}`}
      style={{ fontSize: ratio ? `min(${max}px, calc(100cqw / ${ratio}))` : fallback }}
    >
      {lines.map((line, i) => (
        <span key={line} className={`block w-max whitespace-nowrap ${lineClassName}`}>
          {renderLine(line, i)}
        </span>
      ))}
    </span>
  );

  return ratio ? <span className="block" style={{ containerType: 'inline-size' }}>{inner}</span> : inner;
};

export default FitText;
