import { useLayoutEffect, useRef } from 'react';

/**
 * Sets display type so its longest line runs exactly from edge to edge of the
 * container, at any screen width and with whichever fallback font is in use.
 * All lines share one size. `renderLine` lets callers animate each line.
 */
const FitText = ({
  lines,
  className = '',
  lineClassName = '',
  fallback = '12vw',
  max = 520,
  renderLine = (line) => line,
}) => {
  const ref = useRef(null);
  const key = lines.join('|');

  useLayoutEffect(() => {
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
  }, [key, max]);

  return (
    <span ref={ref} className={`block ${className}`} style={{ fontSize: fallback }}>
      {lines.map((line, i) => (
        <span key={line} className={`block w-max whitespace-nowrap ${lineClassName}`}>
          {renderLine(line, i)}
        </span>
      ))}
    </span>
  );
};

export default FitText;
