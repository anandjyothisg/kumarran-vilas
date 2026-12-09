import { useState, useRef, lazy, Suspense } from 'react';
import { useLocation } from 'react-router';
import { IconChat } from './Icons';
import { track } from '../lib/analytics.js';

// The chat panel (and its styles) is a separate chunk that downloads only when
// a visitor opens the chat — or starts to, on hover/focus of the button.
const loadPanel = () => import('./ChatPanel');
const ChatPanel = lazy(loadPanel);

const AIAssistant = () => {
  const [open, setOpen] = useState(false);
  const launcherRef = useRef(null);
  // The sticky buy bar (product pages, small screens) sits above the bottom nav, so the launcher rises above it.
  const onProduct = useLocation().pathname.startsWith('/products/');

  const close = () => {
    setOpen(false);
    // the launcher re-mounts on close; give focus back to it
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  if (open) {
    return (
      <Suspense fallback={null}>
        <ChatPanel onClose={close} />
      </Suspense>
    );
  }

  return (
    // bottom-20 on mobile clears the fixed MobileNav bar (plus the iOS home indicator)
    <div
      className="no-print fixed right-4 md:right-6 z-50 bottom-[var(--chat-bottom)] md:bottom-20"
      style={{ '--chat-bottom': onProduct ? 'max(9.5rem, calc(9rem + env(safe-area-inset-bottom)))' : 'max(5rem, calc(4.5rem + env(safe-area-inset-bottom)))' }}
    >
      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          setOpen(true);
          track('chat_open');
        }}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        aria-label="Chat with Rani, our assistant"
        aria-haspopup="dialog"
        className="chat-launcher text-on-chat bg-chat hover:bg-chat-hover ring-1 ring-ink/25 rounded-md w-12 h-12 md:w-auto md:h-auto md:px-5 md:py-3 shadow-lg flex items-center justify-center md:gap-2.5 font-semibold md:text-base hover:-translate-y-0.5 hover:shadow-xl transition-[transform,box-shadow,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ink"
      >
        <IconChat className="w-5 h-5 md:w-[18px] md:h-[18px]" />
        <span className="hidden md:inline">Ask Rani</span>
      </button>
    </div>
  );
};

export default AIAssistant;
