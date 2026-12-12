import { Component, useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLocation } from 'react-router';
import { IconChat, IconWhatsApp, IconClose } from './Icons';
import { whatsappLink } from '../config/site.js';
import { track } from '../lib/analytics.js';

// The chat window is its own chunk. It is fetched while the loading screen is up (registered with
// window.__pkvWait, so the loader waits for it), or at idle when the loader did not play, so a tap on
// "Ask Rani" opens it at once. If the chunk is still on its way, the button stays where it is and
// says "Opening…" until the window is ready; if it cannot load (offline, a new deploy replaced the
// file), the visitor gets a WhatsApp fallback instead of nothing.
let panelPromise;
const loadPanel = () => {
  panelPromise ??= import('./ChatPanel').catch((err) => {
    panelPromise = undefined; // allow a retry
    throw err;
  });
  return panelPromise;
};
const ChatPanel = lazy(loadPanel);

class PanelBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <PanelFailed onClose={this.props.onClose} /> : this.props.children;
  }
}

function PanelFailed({ onClose }) {
  return (
    <div role="alertdialog" aria-labelledby="chat-failed-title" className="rani-failed no-print fixed z-[60] right-4 left-4 bottom-[max(5rem,calc(4.5rem+env(safe-area-inset-bottom)))] md:left-auto md:right-6 md:bottom-6 md:w-[22rem]">
      <div className="flex items-start justify-between gap-3">
        <p id="chat-failed-title" className="font-semibold text-ink">Rani could not open just now</p>
        <button type="button" onClick={onClose} aria-label="Close" className="rani-icon-btn -mr-2 -mt-2 text-ink">
          <IconClose className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-1 text-sm text-muted">Please check your connection and try again, or ask us directly on WhatsApp.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => window.location.reload()} className="rani-chip">Reload page</button>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="rani-chip rani-chip-wa">
          <IconWhatsApp className="h-4 w-4" /> WhatsApp us
        </a>
      </div>
    </div>
  );
}

const AIAssistant = () => {
  // closed → opening (chunk on its way, button shows a spinner) → open
  const [state, setState] = useState('closed');
  const launcherRef = useRef(null);
  // The sticky buy bar (product pages, small screens) sits above the bottom nav, so the launcher rises above it.
  const onProduct = useLocation().pathname.startsWith('/products/');

  useEffect(() => {
    if (!window.__pkvReady && window.__pkvWait) {
      window.__pkvWait(loadPanel().catch(() => {}));
      return undefined;
    }
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1500));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const id = idle(() => loadPanel().catch(() => {}));
    return () => cancel(id);
  }, []);

  const openChat = () => {
    if (state !== 'closed') return;
    track('chat_open');
    setState('opening');
    // Open once the code is here, whether it loaded or failed (the boundary shows the fallback).
    loadPanel().then(() => setState('open'), () => setState('open'));
  };

  const close = () => {
    setState('closed');
    // the launcher re-mounts on close; give focus back to it
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  if (state === 'open') {
    return (
      <PanelBoundary onClose={close}>
        <Suspense fallback={null}>
          <ChatPanel onClose={close} />
        </Suspense>
      </PanelBoundary>
    );
  }

  const opening = state === 'opening';
  return (
    // On phones the launcher clears the fixed MobileNav bar (plus the iOS home indicator).
    <div
      className="no-print fixed right-4 md:right-6 z-50 bottom-[var(--chat-bottom)] md:bottom-8"
      style={{ '--chat-bottom': onProduct ? 'max(9.5rem, calc(9rem + env(safe-area-inset-bottom)))' : 'max(5rem, calc(4.5rem + env(safe-area-inset-bottom)))' }}
    >
      <button
        ref={launcherRef}
        type="button"
        onClick={openChat}
        onPointerEnter={() => loadPanel().catch(() => {})}
        onFocus={() => loadPanel().catch(() => {})}
        aria-label={opening ? 'Opening the chat with Rani' : 'Chat with Rani, our assistant'}
        aria-haspopup="dialog"
        aria-busy={opening}
        data-state={state}
        className="rani-launcher"
      >
        <span className="rani-launcher-badge" aria-hidden="true">
          {opening ? <span className="rani-spinner" /> : <IconChat className="h-5 w-5" />}
        </span>
        <span className="rani-launcher-text">
          <span className="rani-launcher-title">{opening ? 'Opening…' : 'Ask Rani'}</span>
          <span className="rani-launcher-sub">Shop assistant</span>
        </span>
      </button>
    </div>
  );
};

export default AIAssistant;
