import { useEffect } from 'react';

// The brand curtain itself is pure CSS (index.css, `html.splash`) and ends on
// its own. This only lets a visitor skip it (tap, click or any key) and tidies
// up the flag afterwards.
const SplashGuard = () => {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('splash')) return undefined;
    const done = () => root.classList.remove('splash');
    const timer = setTimeout(done, 900);
    window.addEventListener('pointerdown', done, { once: true });
    window.addEventListener('keydown', done, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', done);
      window.removeEventListener('keydown', done);
    };
  }, []);
  return null;
};

export default SplashGuard;
