// The wave motif shared by the loader and the page curtain: three thin sine-wave lines that drift
// sideways (CSS transform only, see .wave-* in index.css). Inline SVG, no images. Decorative.
// The path repeats every 400 units, the svg is 800 wide and drifts by exactly half, so the loop is seamless.
const PATH = (y, a) => `M0 ${y} Q100 ${y - a} 200 ${y} T400 ${y} T600 ${y} T800 ${y}`;

const Waves = ({ className = '' }) => (
  <svg className={`waves ${className}`} viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path className="wave wave-a" d={PATH(38, 14)} />
    <path className="wave wave-b" d={PATH(54, 18)} />
    <path className="wave wave-c" d={PATH(70, 12)} />
  </svg>
);

export default Waves;
