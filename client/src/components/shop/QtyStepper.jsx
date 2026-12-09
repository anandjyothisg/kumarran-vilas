import { IconMinus, IconPlus } from '../Icons';
import { MAX_QTY } from '../../commerce/cart.js';

/** Quantity stepper: 44 px targets, labelled buttons, value announced politely. */
const QtyStepper = ({ value, onChange, label, min = 1, className = '' }) => (
  <div className={`inline-flex items-stretch rounded-[3px] bg-paper ring-1 ring-ink/20 ${className}`} role="group" aria-label={label}>
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      className="grid h-11 w-11 place-items-center text-ink transition-colors hover:bg-paper-sand disabled:opacity-40"
      aria-label={`Decrease quantity of ${label}`}
    >
      <IconMinus className="h-4 w-4" />
    </button>
    <output className="grid w-11 place-items-center font-bold tabular-nums text-ink" aria-live="polite">{value}</output>
    <button
      type="button"
      onClick={() => onChange(Math.min(MAX_QTY, value + 1))}
      disabled={value >= MAX_QTY}
      className="grid h-11 w-11 place-items-center text-ink transition-colors hover:bg-paper-sand disabled:opacity-40"
      aria-label={`Increase quantity of ${label}`}
    >
      <IconPlus className="h-4 w-4" />
    </button>
  </div>
);

export default QtyStepper;
