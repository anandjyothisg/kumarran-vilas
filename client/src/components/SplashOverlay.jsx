import Waves from './Waves';

// First-visit loading screen. It is plain server-rendered markup, so it exists from the very first
// paint and does not wait for JavaScript or hydration (which is why the earlier React-mounted overlay
// often never showed on real connections, see reports/LOADER_DIAGNOSIS.md). It is hidden unless the
// inline script in root.jsx adds `html.splash` before first paint, so crawlers, visitors without
// JavaScript and returning visitors see the page at once. Timing is pure CSS (index.css):
// 3 s hold with the progress bar filling, then it slides out left over 0.8 s while the site slides in
// from the right. Any tap or key press skips ahead. Reduced motion: a short static fade.
// TODO(owner): HOLD is --splash-hold in index.css (3 s). The owner may shorten it to about 2 s.

// Runs right after the markup: ends the splash, handles skip, remembers that it played.
export const SPLASH_END_SCRIPT = `(function(){var d=document.documentElement;if(!d.classList.contains('splash'))return;var s=document.getElementById('splash'),done=false;function mark(){try{sessionStorage.setItem('pkv-splash','1')}catch(e){}}function end(){if(done)return;done=true;mark();d.classList.remove('splash','splash-skip')}function skip(){if(done)return;mark();d.classList.add('splash-skip')}s.addEventListener('animationend',function(e){if(e.target===s)end()});addEventListener('pointerdown',skip,{once:true});addEventListener('keydown',skip,{once:true});setTimeout(end,6500)})()`;

const SplashOverlay = () => (
  <>
    <div id="splash" data-splash aria-hidden="true">
      <Waves className="splash-waves" />
      <div className="splash-brand">
        <span className="splash-palani">PALANI</span>
        <span className="splash-name">KUMARRAN VILAS</span>
        <span className="splash-since">SINCE 1940</span>
      </div>
      <div className="splash-bar"><i /></div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: SPLASH_END_SCRIPT }} />
  </>
);

export default SplashOverlay;
