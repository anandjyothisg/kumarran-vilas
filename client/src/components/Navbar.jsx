import { useState, useEffect } from 'react';
import { Link, NavLink as RouterNavLink } from 'react-router';
import { m, AnimatePresence } from 'motion/react';
import { EASE_OUT } from './motion-tokens';
import { SITE } from '../config/site.js';
import CartButton from './shop/CartButton';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'Our Story' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

const Logo = () => (
  <Link to="/" className="block" aria-label={`${SITE.brandName} — home`}>
    <img
      src={SITE.logo}
      alt={`${SITE.brandName} logo`}
      width={400}
      height={143}
      className="h-[48px] w-auto"
    />
  </Link>
);

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Only a boolean is stored, so scrolling re-renders the navbar at most when
  // the threshold is crossed — never the whole page on every scroll event.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu when resizing to desktop
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={`sticky top-0 w-full z-50 transition-[background-color,box-shadow] duration-500 ease-in-out border-b border-ink/15 ${
        isScrolled
          ? 'bg-white/90 shadow-[0_4px_30px_rgba(118,42,42,0.15),0_0_10px_rgba(118,42,42,0.05)]'
          : 'bg-white/60'
      }`}
    >
      <nav aria-label="Main">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop view with centered layout - logo and nav horizontally aligned */}
          <div className="hidden md:flex items-center justify-center h-20">
            <div className="flex items-center justify-center space-x-6">
              <div className="flex-shrink-0 transition-transform duration-500 ease-in-out hover:scale-105">
                <Logo />
              </div>

              <div className="flex items-baseline space-x-2">
                {LINKS.map((link) => (
                  <NavItem key={link.to} to={link.to} end={link.end}>{link.label}</NavItem>
                ))}
              </div>
              <CartButton />
            </div>
          </div>

          {/* Mobile view */}
          <div className="md:hidden flex items-center justify-between h-20">
            <div className="flex-shrink-0">
              <Logo />
            </div>

            <div className="flex items-center gap-1.5">
            <CartButton />
            <m.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsMenuOpen((open) => !open)}
              className="inline-flex items-center justify-center p-2.5 rounded-md bg-white border border-accent/60 text-accent-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-200 hover:bg-accent-soft/40"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <span className="sr-only">{isMenuOpen ? 'Close main menu' : 'Open main menu'}</span>
              <div className="relative w-6 h-6" aria-hidden="true">
                <span
                  className={`absolute block w-6 h-0.5 bg-accent-strong transition-all duration-300 ease-in-out ${
                    isMenuOpen ? 'rotate-45 top-3' : 'top-2'
                  }`}
                ></span>
                <span
                  className={`absolute block w-6 h-0.5 bg-accent-strong transition-all duration-300 ease-in-out top-3 ${
                    isMenuOpen ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
                  }`}
                ></span>
                <span
                  className={`absolute block w-6 h-0.5 bg-accent-strong transition-all duration-300 ease-in-out ${
                    isMenuOpen ? '-rotate-45 top-3' : 'top-4'
                  }`}
                ></span>
              </div>
            </m.button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence initial={false}>
          {isMenuOpen && (
            <m.div
              id="mobile-menu"
              key="mobile-menu"
              className="md:hidden overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              <m.div
                className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gradient-to-b from-amber-50 to-white border-t border-amber-800/20 shadow-lg"
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }}
              >
                {LINKS.map((link) => (
                  <m.div
                    key={link.to}
                    variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE_OUT } } }}
                  >
                    <Link
                      to={link.to}
                      onClick={closeMenu}
                      className="block px-3 py-3 rounded-md text-base font-medium text-ink hover:text-ink-hover hover:bg-amber-200/40 transition-colors duration-300 ease-in-out"
                    >
                      {link.label}
                    </Link>
                  </m.div>
                ))}
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

const NavItem = ({ to, end, children }) => (
  <RouterNavLink
    to={to}
    end={end}
    className="group inline-flex min-h-11 items-center px-4 py-2 rounded-md text-sm font-medium text-ink transition-colors duration-300 ease-in-out relative hover:bg-amber-100/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
  >
    {({ isActive }) => (
      <>
        {children}
        <span
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 bg-accent-strong transition-all duration-300 ease-in-out group-hover:w-4/5 group-focus-visible:w-4/5 ${isActive ? 'w-4/5' : 'w-0'}`}
          aria-hidden="true"
        ></span>
      </>
    )}
  </RouterNavLink>
);

export default Navbar;
