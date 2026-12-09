/**
 * Shared icon set — light-weight stroke SVGs sized by the `className` passed in.
 * Using one source keeps stroke weight and corner style uniform site-wide and
 * replaces the emoji/inline-SVG mix that had crept into individual components.
 */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
  'aria-hidden': 'true',
};

export const IconHome = (p) => (
  <svg {...base} {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></svg>
);

export const IconGrid = (p) => (
  <svg {...base} {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></svg>
);

export const IconPhone = (p) => (
  <svg {...base} {...p}><path d="M4 4.5h3.2l1.5 4.2-2 1.2a11 11 0 0 0 5.4 5.4l1.2-2 4.2 1.5V18a1.5 1.5 0 0 1-1.5 1.5A14.5 14.5 0 0 1 3.5 6 1.5 1.5 0 0 1 5 4.5Z" /></svg>
);

export const IconMail = (p) => (
  <svg {...base} {...p}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.8 6.8 8.2 5.6 8.2-5.6" /></svg>
);

export const IconPin = (p) => (
  <svg {...base} {...p}><path d="M12 21s6.5-5.6 6.5-10.3A6.5 6.5 0 0 0 5.5 10.7C5.5 15.4 12 21 12 21Z" /><circle cx="12" cy="10.4" r="2.4" /></svg>
);

export const IconChat = (p) => (
  <svg {...base} {...p}><path d="M20.5 12c0 4-3.8 7.2-8.5 7.2a9.7 9.7 0 0 1-2.6-.35L4.5 20.5l1.2-3.3A6.9 6.9 0 0 1 3.5 12C3.5 8 7.3 4.8 12 4.8s8.5 3.2 8.5 7.2Z" /></svg>
);

export const IconWhatsApp = (p) => (
  <svg {...base} {...p}><path d="M20.5 11.7a8.4 8.4 0 0 1-12.3 7.4L4 20.5l1.4-4.1a8.4 8.4 0 1 1 15.1-4.7Z" /><path d="M9.4 9.1c.3 2.6 2.9 5.2 5.5 5.5.6.07 1.2-.4 1.3-1l.1-.7-2-.9-.8.9a6.6 6.6 0 0 1-2.4-2.4l.9-.8-.9-2-.7.1c-.6.1-1.07.7-1 1.3Z" /></svg>
);

export const IconArrowRight = (p) => (
  <svg {...base} {...p}><path d="M4.5 12h15" /><path d="m13.5 6 6 6-6 6" /></svg>
);

export const IconChevronRight = (p) => (
  <svg {...base} {...p}><path d="m9 5 7 7-7 7" /></svg>
);

export const IconChevronLeft = (p) => (
  <svg {...base} {...p}><path d="m15 5-7 7 7 7" /></svg>
);

export const IconCheck = (p) => (
  <svg {...base} {...p}><path d="m4.5 12.5 5 5 10-11" /></svg>
);

export const IconShare = (p) => (
  <svg {...base} {...p}><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="m8.3 10.7 7.4-3.9M8.3 13.3l7.4 3.9" /></svg>
);

export const IconPlus = (p) => (
  <svg {...base} {...p}><path d="M12 5.5v13M5.5 12h13" /></svg>
);

export const IconMinus = (p) => (
  <svg {...base} {...p}><path d="M5.5 12h13" /></svg>
);

export const IconTruck = (p) => (
  <svg {...base} {...p}><path d="M3.5 7.5h9v9h-9z" /><path d="M12.5 11h4l3 3v2.5h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></svg>
);

export const IconShield = (p) => (
  <svg {...base} {...p}><path d="M12 3.5l7 2.5v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6Z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>
);

export const IconAward = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="9.5" r="5" /><path d="m9 14-1.5 6 4.5-2.5L16.5 20 15 14" /></svg>
);

export const IconCalendar = (p) => (
  <svg {...base} {...p}><rect x="3.5" y="5.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8.5 3.5v4M15.5 3.5v4" /></svg>
);

export const IconLeaf = (p) => (
  <svg {...base} {...p}><path d="M20 4c-8 0-13 4-13 10a6 6 0 0 0 .6 2.6" /><path d="M20 4c0 9-5 13-11 13H6.6" /><path d="M4 20c1-2.5 2.2-4 4-5" /></svg>
);

export const IconStarOutline = (p) => (
  <svg {...base} {...p}><path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z" /></svg>
);

export const IconSparkle = (p) => (
  <svg {...base} {...p}><path d="M12 4v5M12 15v5M4 12h5M15 12h5" /><path d="m7.5 7.5 2.5 2.5M14 14l2.5 2.5M16.5 7.5 14 10M10 14l-2.5 2.5" /></svg>
);

export const IconSend = (p) => (
  <svg {...base} {...p}><path d="M4.5 12 20 4.5 15.5 20 11 13.5Z" /><path d="m11 13.5 9-9" /></svg>
);

export const IconClose = (p) => (
  <svg {...base} {...p}><path d="m6 6 12 12M18 6 6 18" /></svg>
);

export const IconFacebook = (p) => (
  <svg {...base} {...p}><path d="M14.5 8.5h2.2M14.5 8.5c0-2 .8-3 2.2-3h1.3" /><path d="M14.5 8.5V20" /><path d="M11 12h6" /></svg>
);

export const IconInstagram = (p) => (
  <svg {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.4" /><circle cx="16.6" cy="7.4" r=".9" fill="currentColor" stroke="none" /></svg>
);

export const IconYouTube = (p) => (
  <svg {...base} {...p}><rect x="3" y="6" width="18" height="12" rx="3.5" /><path d="m11 9.8 4 2.2-4 2.2Z" /></svg>
);

/** Small connection-status dot used by the chat widget. */
export const IconStatusDot = ({ className = '', tone = 'idle' }) => {
  const fill = {
    connected: 'var(--color-success)',
    error: 'var(--color-danger)',
    testing: 'var(--color-accent)',
    idle: 'var(--color-idle)',
  }[tone];
  return (
    <svg viewBox="0 0 8 8" className={className} aria-hidden="true">
      <circle cx="4" cy="4" r="3" fill={fill} />
    </svg>
  );
};

export const IconAlert = (p) => (
  <svg {...base} {...p}><path d="M12 4.5 21 19.5H3Z" /><path d="M12 10v4M12 16.5v.5" /></svg>
);

export const IconCart = (p) => (
  <svg {...base} {...p}><path d="M3 4h2.2l2 11h10.4l1.9-8H6.1" /><circle cx="9" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></svg>
);

export const IconTrash = (p) => (
  <svg {...base} {...p}><path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l.8 13h9.4l.8-13M10 10.5v6M14 10.5v6" /></svg>
);
