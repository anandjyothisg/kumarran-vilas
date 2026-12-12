// Small shared primitives, so every button, badge and eyebrow has one definition.
// Each reproduces the look the pages already had; nothing here introduces a new style.

import { Link } from 'react-router';

const cx = (...parts) => parts.filter(Boolean).join(' ');

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2.5 rounded-[3px] font-semibold select-none ' +
  'transition-[background-color,box-shadow,transform,opacity] duration-200 ' +
  'active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress';

const BUTTON_VARIANTS = {
  whatsapp: 'bg-whatsapp text-white font-bold hover:bg-whatsapp-dark',
  outline: 'bg-paper text-ink ring-1 ring-ink/20 hover:ring-ink/50',
  ghost: 'text-ink ring-1 ring-ink/30 hover:bg-ink/5 hover:ring-ink/60',
  primary: 'bg-ink text-paper hover:bg-ink-hover',
};

const BUTTON_SIZES = {
  md: 'min-h-12 px-4 text-sm',
  lg: 'min-h-[54px] px-6 text-base',
};

/**
 * @param {{ variant?: keyof typeof BUTTON_VARIANTS, size?: keyof typeof BUTTON_SIZES, loading?: boolean,
 *   block?: boolean, className?: string, href?: string, children: React.ReactNode } & Record<string, unknown>} props
 * Renders a router <Link> when `to` is given, an <a> when `href` is given, otherwise a <button type="button">.
 */
export function Button({ variant = 'outline', size = 'md', loading = false, block = false, className, href, to, children, ...rest }) {
  // A full-width button wraps onto a second line in a narrow column (two product cards side by side
  // on a 320px phone) instead of pushing the page wider than the screen.
  const classes = cx(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], block ? 'w-full whitespace-normal text-center leading-tight py-2' : 'whitespace-nowrap', className);
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} aria-busy={loading || undefined} disabled={rest.disabled || loading} {...rest}>
      {children}
    </button>
  );
}

/** Small uppercase label, for example "Premium". tone: 'ink' (on photos) or 'paper'. */
export function Badge({ tone = 'ink', className, children }) {
  const tones = {
    ink: 'bg-ink text-gold-pale px-2.5 py-1 text-[11px]',
    paper: 'bg-paper/85 text-ink px-1.5 py-0.5 text-[10px]',
  };
  return <span className={cx('rounded-[2px] font-bold uppercase tracking-[0.12em]', tones[tone], className)}>{children}</span>;
}

/** Section eyebrow plus optional hairline, the small caption above headings. */
export function Eyebrow({ children, className }) {
  return <p className={cx('t-eyebrow text-muted', className)}>{children}</p>;
}
