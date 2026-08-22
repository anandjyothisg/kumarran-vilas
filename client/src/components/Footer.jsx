import { Link } from 'react-router-dom';
import {
  IconPhone, IconMail, IconPin, IconWhatsApp, IconArrowRight,
  IconFacebook, IconInstagram, IconYouTube,
} from './Icons';

const WHATSAPP_NUMBER = '919443060703';
const MAPS_URL = 'https://maps.app.goo.gl/KmhuoCn2KzfwA7DG7';

const aboutLinks = [
  { label: 'Our Legacy', href: '/#legacy' },
  { label: 'Our Story', href: '/#story' },
  { label: 'Collections', href: '/#products' },
  { label: 'Contact Us', href: '/#contact' },
];

// Real catalogue entries, linking to their actual product pages.
const productLinks = [
  { label: 'Viboothi', to: '/product/1' },
  { label: 'Sandal Scented Powder', to: '/product/6' },
  { label: 'Sandal Scented Tablets', to: '/product/8' },
  { label: 'Dasangam Dhoop Powder', to: '/product/11' },
  { label: 'Javvathu Powder', to: '/product/12' },
  { label: 'Panchamirtham', to: '/product/13' },
];

const Footer = () => {
  return (
    <footer id="contact" className="bg-sky-50 border-t border-sky-200/70 text-stone-600">
      {/* thin golden hairline for a touch of warmth against the sky palette */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-accent-500/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">

          {/* Brand + contact */}
          <div className="lg:col-span-4 space-y-5">
            <img src="/images/logo_foot.png" alt="Palani Kumaran Vilas" className="h-11 w-auto" />
            <p className="t-small text-stone-500 max-w-xs">
              Preserving traditional spiritual values since 1940 — pure Viboothi, sandalwood
              and pooja products for devotees across India.
            </p>

            <ul className="space-y-2.5">
              <li>
                <a href="tel:+919443060703" className="group flex items-start gap-2.5 t-small text-stone-600 hover:text-sky-700 transition-colors">
                  <IconPhone className="w-4 h-4 mt-0.5 text-sky-600 shrink-0" />
                  <span>+91 94430 60703 · +91 99944 65006</span>
                </a>
              </li>
              <li>
                <a href="tel:+914545240302" className="group flex items-start gap-2.5 t-small text-stone-600 hover:text-sky-700 transition-colors">
                  <IconPhone className="w-4 h-4 mt-0.5 text-sky-600 shrink-0" />
                  <span>04545-240302 · 04545-240320</span>
                </a>
              </li>
              <li>
                <a href="mailto:palanikumaranvilas1940@gmail.com" className="group flex items-start gap-2.5 t-small text-stone-600 hover:text-sky-700 transition-colors break-all">
                  <IconMail className="w-4 h-4 mt-0.5 text-sky-600 shrink-0" />
                  <span>palanikumaranvilas1940@gmail.com</span>
                </a>
              </li>
              <li>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2.5 t-small text-stone-600 hover:text-sky-700 transition-colors">
                  <IconPin className="w-4 h-4 mt-0.5 text-sky-600 shrink-0" />
                  <span>No. 105, Sannathi Street, Adivaram,<br />Palani – 624601, Tamil Nadu</span>
                </a>
              </li>
            </ul>

            <div className="flex gap-2.5 pt-1">
              <SocialIcon href="https://facebook.com/kumarranvilas" label="Facebook"><IconFacebook className="w-[18px] h-[18px]" /></SocialIcon>
              <SocialIcon href="https://instagram.com/kumarranvilas" label="Instagram"><IconInstagram className="w-[18px] h-[18px]" /></SocialIcon>
              <SocialIcon href={`https://wa.me/${WHATSAPP_NUMBER}`} label="WhatsApp"><IconWhatsApp className="w-[18px] h-[18px]" /></SocialIcon>
              <SocialIcon href="https://youtube.com/@kumarranvilas" label="YouTube"><IconYouTube className="w-[18px] h-[18px]" /></SocialIcon>
            </div>
          </div>

          {/* About */}
          <div className="lg:col-span-2">
            <FooterHeading>About</FooterHeading>
            <ul className="space-y-2.5">
              {aboutLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="t-small text-stone-600 hover:text-sky-700 transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div className="lg:col-span-3">
            <FooterHeading>Products</FooterHeading>
            <ul className="space-y-2.5">
              {productLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="t-small text-stone-600 hover:text-sky-700 transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit / enquire */}
          <div className="lg:col-span-3">
            <FooterHeading>Visit Us</FooterHeading>
            <div className="overflow-hidden rounded-md border border-sky-200 bg-white">
              <iframe
                title="Palani Kumaran Vilas location"
                src="https://www.google.com/maps?q=No.105,+Sannathi+Street,+Adivaram,+Palani,+Tamil+Nadu+624601&output=embed"
                className="w-full h-28 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-3 py-2 border-t border-sky-100 hover:bg-sky-50 transition-colors"
              >
                <span className="t-small text-stone-700">Get directions</span>
                <IconArrowRight className="w-4 h-4 text-sky-600" />
              </a>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sky mt-4 w-full rounded-md px-4 py-2.5 flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <IconWhatsApp className="w-4 h-4" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Bottom bar — centred so the floating chat button (fixed to the
            viewport's bottom-right) never sits on top of this text. */}
        <div className="mt-12 pt-6 border-t border-sky-200/80 flex flex-col items-center gap-2 text-center pb-4 md:pb-6">
          <p className="t-small text-stone-500">
            © {new Date().getFullYear()} Palani Kumaran Vilas. All rights reserved.
          </p>
          <p className="t-small text-stone-500">
            Developed by{' '}
            <a
              href="https://anand-jyothis-portfolio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-700 hover:text-sky-800 underline decoration-accent-500/70 decoration-2 underline-offset-2 transition-colors"
            >
              Anand Jyothis
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

const FooterHeading = ({ children }) => (
  <h4 className="t-eyebrow text-stone-500 mb-4">
    {children}
    <span className="block mt-2 h-px w-8 bg-accent-500" />
  </h4>
);

const SocialIcon = ({ href, label, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="w-9 h-9 rounded-full flex items-center justify-center border border-sky-300/80 text-sky-700 bg-white hover:bg-sky-100 hover:border-sky-400 transition-colors"
  >
    {children}
  </a>
);

export default Footer;
