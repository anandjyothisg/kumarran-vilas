import { Link } from 'react-router';
import { formatInr, productPath, getProductBySlug } from '../../data/products.js';
import { imgSize } from '../../lib/img.js';
import { removeItem, setQty } from '../../commerce/cart.js';
import { IconTrash } from '../Icons';
import QtyStepper from './QtyStepper';

/** The list of cart lines, shared by the drawer and the /cart page. */
const CartLines = ({ lines, onNavigate, compact = false }) => (
  <ul className="divide-y divide-ink/10">
    {lines.map((l) => {
      const product = getProductBySlug(l.slug);
      const label = `${l.name}${l.size ? `, ${l.size}` : ''}`;
      return (
        <li key={l.key} className="flex gap-3 py-4" data-testid="cart-line">
          <Link
            to={productPath(product)}
            onClick={onNavigate}
            className={`relative block shrink-0 overflow-hidden rounded-[3px] ring-1 ring-ink/10 ${compact ? 'h-[72px] w-[72px]' : 'h-24 w-24'}`}
            style={{ background: l.tint ?? 'var(--color-paper-sand)' }}
            aria-hidden="true"
            tabIndex={-1}
          >
            <img src={l.image} alt="" {...imgSize(l.image)} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-2" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link to={productPath(product)} onClick={onNavigate} className="line-clamp-2 text-[0.9375rem] font-semibold leading-snug text-ink hover:underline">
              {l.name}
            </Link>
            {l.size && <p className="text-[13px] text-muted">{l.size}</p>}
            <p className="mt-0.5 text-[13px] tabular-nums text-muted">{formatInr(l.unitPrice)} each</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <QtyStepper value={l.qty} label={label} onChange={(q) => setQty(l.slug, l.size, q)} />
              <p className="text-base font-bold tabular-nums text-ink" aria-label={`Line total ${formatInr(l.lineTotal)}`}>{formatInr(l.lineTotal)}</p>
            </div>
            <button
              type="button"
              onClick={() => removeItem(l.slug, l.size)}
              className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-ink underline decoration-gold-line decoration-2 underline-offset-4"
              aria-label={`Remove ${label} from cart`}
            >
              <IconTrash className="h-4 w-4" /> Remove
            </button>
          </div>
        </li>
      );
    })}
  </ul>
);

export default CartLines;
