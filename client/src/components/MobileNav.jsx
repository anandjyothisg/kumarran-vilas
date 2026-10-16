import { Link, useLocation } from 'react-router-dom';
import { IconHome, IconGrid, IconWhatsApp, IconPhone, IconPin } from './Icons';

const WHATSAPP_NUMBER = '919443060703';
const PHONE_NUMBER = '+919443060703';
const MAPS_URL = 'https://maps.app.goo.gl/KmhuoCn2KzfwA7DG7';

/**
 * Fixed bottom navigation for small screens only. Every item is a real
 * destination or a working contact action — no placeholders.
 */
const MobileNav = () => {
  const { pathname } = useLocation();
  const onHome = pathname === '/';

  const itemClass =
    'flex flex-1 flex-col items-center justify-center gap-1 min-h-14 py-2 text-xs font-medium transition-[color,transform] duration-150 active:scale-90';

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-sky-200/70 bg-white/95"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Quick navigation"
    >
      <div className="flex items-stretch">
        <Link to="/" className={`${itemClass} ${onHome ? 'text-sky-700' : 'text-stone-500'}`}>
          <IconHome className="w-[22px] h-[22px]" />
          <span>Home</span>
        </Link>

        <Link to="/#products" className={`${itemClass} text-stone-500`}>
          <IconGrid className="w-[22px] h-[22px]" />
          <span>Products</span>
        </Link>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${itemClass} text-stone-500`}
        >
          <IconWhatsApp className="w-[22px] h-[22px]" />
          <span>Enquire</span>
        </a>

        <a href={`tel:${PHONE_NUMBER}`} className={`${itemClass} text-stone-500`}>
          <IconPhone className="w-[22px] h-[22px]" />
          <span>Call</span>
        </a>

        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${itemClass} text-stone-500`}
        >
          <IconPin className="w-[22px] h-[22px]" />
          <span>Visit</span>
        </a>
      </div>
    </nav>
  );
};

export default MobileNav;
