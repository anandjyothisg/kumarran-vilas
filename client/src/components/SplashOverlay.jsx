// The loading screen: the original gold ground, spinning ring, maroon disc and Om, with a real progress
// bar. It plays on every full page load (refresh, typed URL, link from outside), on every page.
//
// Why it is built this way:
// - It is plain server-rendered markup (inside dangerouslySetInnerHTML, so React never diffs or
//   re-renders it), present from the very first paint. A React-mounted loader appears only after the
//   JavaScript has downloaded, which on a phone is often too late (reports/LOADER_DIAGNOSIS.md).
// - It is hidden unless the inline script in root.jsx adds `html.splash` before first paint. Crawlers,
//   automated browsers, `?splash=0` and visitors without JavaScript never get the class, so they see
//   the page at once and SEO is unaffected.
// - The time on screen is used: LOADER_SCRIPT below waits until everything the visitor is about to see
//   is in the browser (every image on the page at the size the browser will pick, the web font, the
//   stylesheet and scripts, and the app having hydrated, so taps work), plus any extra work the app
//   registers through window.__pkvWait (the chat window's code, the hero's other slides). The bar
//   shows that real progress. It never lifts before MIN_MS (so it reads as intentional, not a flash)
//   and never holds longer than MAX_MS, and each item has its own timeout, so one slow image cannot
//   trap a visitor.
// - Then it slides out to the left while the site slides in from the right, as the original did.

const MIN_MS = 2200;
const MAX_MS = 12000;
const ITEM_TIMEOUT_MS = 8000;

// Fixed, not random: the markup is rendered at build time and must be identical on every load.
const PARTICLES = Array.from({ length: 30 }, (_, i) => {
  const r = (n) => ((Math.sin((i + 1) * n) + 1) / 2);
  return {
    x: (r(12.9898) * 100).toFixed(1),
    y: (r(78.233) * 100).toFixed(1),
    s: (r(37.719) * 5 + 2).toFixed(1),
    d: (r(93.989) * 10 + 5).toFixed(1),
    dl: (r(45.164) * 5).toFixed(1),
    o: (r(21.073) * 0.6 + 0.2).toFixed(2),
  };
});

const particles = PARTICLES.map(
  (p) => `<span style="left:${p.x}%;top:${p.y}%;width:${p.s}px;height:${p.s}px;opacity:${p.o};animation-duration:${p.d}s;animation-delay:-${p.dl}s"></span>`,
).join('');

const MARKUP = `
<div class="ld-ground"></div>
<div class="ld-particles" aria-hidden="true">${particles}</div>
<div class="ld-rays" aria-hidden="true"></div>
<div class="ld-emblem" aria-hidden="true">
  <div class="ld-ring"><i></i></div>
  <div class="ld-halo"></div>
  <div class="ld-disc"></div>
  <div class="ld-om">
    <img src="/images/om_symbol.webp" alt="" width="405" height="512" fetchpriority="high" decoding="sync">
    <span class="ld-om-glow"></span>
  </div>
</div>
<div class="ld-foot">
  <div class="ld-bar" role="progressbar" aria-label="Loading Palani Kumarran Vilas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
  <p class="ld-label"><span class="ld-label-wait">LOADING<span class="ld-dots"><i>.</i><i>.</i><i>.</i></span></span><span class="ld-label-done">KUMARRAN VILAS</span></p>
</div>`;

// Runs right after the markup, before any app script. Plain ES5 so it runs in every browser.
export const LOADER_SCRIPT = `(function(){
var d=document.documentElement;if(!d.classList.contains('splash'))return;
var MIN=${MIN_MS},MAX=${MAX_MS},EACH=${ITEM_TIMEOUT_MS};
var s=document.getElementById('splash'),bar=s.querySelector('.ld-bar'),fill=bar.firstChild;
var t0=Date.now(),total=0,done=0,shown=0,finished=false,seen={};
function now(){return Date.now()-t0}
function track(p){total++;var settled=false;function ok(){if(settled)return;settled=true;done++;tick()}
  setTimeout(ok,EACH);try{Promise.resolve(p).then(ok,ok)}catch(e){ok()}}
function waitImg(src,srcset,sizes){var key=srcset||src;if(!key||seen[key])return;seen[key]=1;
  track(new Promise(function(res){var i=new Image();i.decoding='async';if(sizes)i.sizes=sizes;if(srcset)i.srcset=srcset;if(src)i.src=src;
    function fin(){(i.decode?i.decode():Promise.resolve()).then(res,res)}
    if(i.complete&&i.naturalWidth)fin();else{i.onload=fin;i.onerror=res}}))}
function scan(){var imgs=document.images;for(var k=0;k<imgs.length;k++){var im=imgs[k];if(s.contains(im))continue;
    waitImg(im.getAttribute('src'),im.getAttribute('srcset'),im.getAttribute('sizes'))}
  var extra=document.querySelectorAll('[data-pkv-preload]');for(var j=0;j<extra.length;j++){try{JSON.parse(extra[j].getAttribute('data-pkv-preload')).forEach(function(x){waitImg(x.src,x.srcset,x.sizes)})}catch(e){}}}
function event(name,flag){return new Promise(function(res){if(window[flag])res();else addEventListener(name,res,{once:true})})}
window.__pkvWait=function(p){if(!finished)track(p)};
track(new Promise(function(res){addEventListener('load',res,{once:true})}));
track(event('pkv:hydrated','__pkvHydrated'));
if(document.fonts&&document.fonts.ready)track(document.fonts.ready);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});else scan();
addEventListener('pkv:hydrated',scan,{once:true});
function paint(){var real=total?done/total:0,time=Math.min(1,now()/MIN);var v=Math.min(real,time);if(v>shown)shown=v;
  var pct=Math.round(shown*100);fill.style.transform='scaleX('+shown+')';bar.setAttribute('aria-valuenow',pct)}
function tick(){paint();if(!finished&&done>=total&&now()>=MIN)finish()}
var timer=setInterval(tick,60);
setTimeout(function(){finish(true)},MAX);
function finish(capped){if(finished)return;finished=true;clearInterval(timer);shown=1;paint();
  d.classList.add('splash-done');
  if(window.__pkvDev)console.info('[loader] '+(capped?'lifted at the '+MAX+' ms cap':'everything loaded')+': '+done+'/'+total+' items in '+now()+' ms');
  setTimeout(function(){d.classList.add('splash-out');
    setTimeout(function(){d.classList.remove('splash','splash-done','splash-out');window.__pkvReady=1;dispatchEvent(new Event('pkv:ready'))},900)},420)}
})()`;

const SplashOverlay = () => (
  <>
    <div id="splash" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MARKUP }} />
    <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
  </>
);

export default SplashOverlay;
