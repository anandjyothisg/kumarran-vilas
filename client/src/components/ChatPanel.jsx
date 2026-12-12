import { useState, useRef, useEffect } from 'react';
import { checkHealth, sendChatMessage } from '../lib/api';
import { IconStatusDot, IconWhatsApp, IconSend, IconClose, IconAlert } from './Icons';
import { whatsappLink } from '../config/site.js';
import './ChatPanel.css';

const MAX_MESSAGE_LENGTH = 1000; // mirrors the server-side limit

const STATUS_TEXT = {
  connected: 'Online',
  testing: 'Connecting…',
  error: 'Offline right now',
};

// One tap asks the question. Kept to things the assistant knows from the catalogue.
const SUGGESTIONS = [
  'What is the price of Dasangam Dhoop Powder?',
  'Which Viboothi is best for daily pooja?',
  'Tell me about your sandal products',
  'How do I place an order?',
];

function friendlyError(err) {
  switch (err?.status) {
    case 'network':
      return 'I could not reach the shop right now. Please check your connection and try again.';
    case 'timeout':
      return 'This is taking longer than usual. Please try again in a moment.';
    case 429:
      // The server says which limit and how long to wait (server/rateLimits.js).
      return err.message?.startsWith('HTTP') || !err.message
        ? `That is a lot of questions at once! Please wait ${err.retryAfter ? `about ${err.retryAfter} seconds` : 'a minute'} and try again.`
        : err.message;
    case 503:
      return 'Rani is resting just now. Please WhatsApp or call us directly, we are happy to help.';
    case 502:
    case 504:
      return 'Rani took too long to answer. Please try again in a moment.';
    case 400:
      return err.message || 'I could not read that message. Could you rephrase it?';
    default:
      return 'Something went wrong on our side. Please try again, or WhatsApp or call us directly.';
  }
}

// The conversation outlives the window: closing and reopening Rani, or moving to another page,
// keeps what was said. A full reload starts afresh.
let savedMessages = [];
let nextId = 0;

const Avatar = ({ size = 'md' }) => (
  <span className={`rani-avatar rani-avatar-${size}`} aria-hidden="true">
    <img src="/images/om_symbol.webp" alt="" width={405} height={512} />
  </span>
);

const ChatPanel = ({ onClose }) => {
  const [messages, setMessages] = useState(() => savedMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('testing');
  const [viewportHeight, setViewportHeight] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    savedMessages = messages;
  }, [messages]);

  // Health check only once the chat is opened. It also wakes a sleeping server
  // while the visitor is still typing their first question.
  useEffect(() => {
    let cancelled = false;
    checkHealth()
      .then(() => !cancelled && setConnectionStatus('connected'))
      .catch(() => !cancelled && setConnectionStatus('error'));
    return () => {
      cancelled = true;
    };
  }, []);

  // Follow the newest message. The welcome stays scrolled to its top, so the first suggestions show.
  useEffect(() => {
    if (!messages.length) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    // On phones, focusing straight away throws the keyboard up over the welcome; let them tap first.
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus();
    else panelRef.current?.focus();
  }, []);

  // Full-screen on phones: lock the page behind it and follow the on-screen
  // keyboard so the input is never hidden behind it.
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (!isMobile) return undefined;

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const vv = window.visualViewport;
    const onResize = () => setViewportHeight(vv.height);
    vv?.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = overflow;
      vv?.removeEventListener('resize', onResize);
    };
  }, []);

  const send = async (raw) => {
    const text = raw.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { id: nextId++, sender: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const data = await sendChatMessage(text);
      setMessages((prev) => [...prev, { id: nextId++, sender: 'ai', text: data.reply }]);
      setConnectionStatus('connected');
    } catch (err) {
      if (err?.status === 'network' || err?.status === 'timeout') setConnectionStatus('error');
      setMessages((prev) => [...prev, { id: nextId++, sender: 'ai', text: friendlyError(err), isError: true }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    // keep keyboard focus inside the dialog
    if (e.key === 'Tab' && panelRef.current) {
      const focusable = panelRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="chat-root no-print fixed inset-0 z-[60] md:inset-auto md:bottom-6 md:right-6">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="rani-panel"
        style={viewportHeight ? { height: `${viewportHeight}px` } : undefined}
      >
        <header className="rani-header">
          <Avatar size="lg" />
          <div className="min-w-0 flex-1">
            <h2 id="chat-title" className="rani-title">Rani</h2>
            <p className="rani-status">
              <IconStatusDot className="h-2 w-2 shrink-0" tone={connectionStatus} />
              <span className="truncate">{STATUS_TEXT[connectionStatus]} · Palani Kumarran Vilas</span>
            </p>
          </div>
          <button type="button" onClick={onClose} className="rani-icon-btn" aria-label="Close chat">
            <IconClose className="h-5 w-5" />
          </button>
        </header>

        <div ref={listRef} className="rani-messages" aria-live="polite" aria-relevant="additions">
          {messages.length === 0 ? (
            <div className="rani-welcome">
              <Avatar size="xl" />
              <p className="rani-welcome-title">Vanakkam! I am Rani.</p>
              <p className="rani-welcome-text">
                Ask me about our Viboothi, sandal, Dasangam and other pooja products, their prices, or how to order.
              </p>
              <div className="rani-suggestions" role="group" aria-label="Suggested questions">
                {SUGGESTIONS.map((q) => (
                  <button key={q} type="button" className="rani-chip" onClick={() => send(q)} disabled={loading}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="rani-thread">
              {messages.map((msg, i) => {
                const mine = msg.sender === 'user';
                const firstOfRun = i === 0 || messages[i - 1].sender !== msg.sender;
                return (
                  <li key={msg.id} className={`rani-row ${mine ? 'is-user' : 'is-ai'} ${firstOfRun ? 'is-first' : ''}`}>
                    {!mine && (firstOfRun ? <Avatar size="sm" /> : <span className="rani-avatar-gap" aria-hidden="true" />)}
                    <div className={`rani-bubble ${mine ? 'rani-bubble-user' : msg.isError ? 'rani-bubble-error' : 'rani-bubble-ai'}`}>
                      <span className="sr-only">{mine ? 'You said: ' : 'Rani: '}</span>
                      {msg.isError && <IconAlert className="mr-1.5 inline h-4 w-4 align-[-3px]" />}
                      {msg.text}
                    </div>
                  </li>
                );
              })}
              {loading && (
                <li className="rani-row is-ai is-first">
                  <Avatar size="sm" />
                  <div className="rani-bubble rani-bubble-ai rani-typing" role="status">
                    <span className="sr-only">Rani is typing</span>
                    <i /><i /><i />
                  </div>
                </li>
              )}
            </ol>
          )}
        </div>

        {connectionStatus === 'error' && (
          <p className="rani-offline" role="status">
            Rani is offline just now.
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="rani-offline-link">
              <IconWhatsApp className="h-4 w-4" /> WhatsApp us
            </a>
          </p>
        )}

        {/* Never disabled by connection state; the send itself reports problems. */}
        <form onSubmit={onSubmit} className="rani-composer">
          <div className="rani-field">
            <label htmlFor="chat-input" className="sr-only">Message Rani</label>
            <input
              id="chat-input"
              ref={inputRef}
              type="text"
              placeholder="Ask about a product…"
              value={input}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className="rani-send" disabled={loading || !input.trim()} aria-label="Send message">
              <IconSend className="h-5 w-5" />
            </button>
          </div>
          <p className="rani-note">
            Rani is an AI assistant and can make mistakes. To order,{' '}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp us</a>.
          </p>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
