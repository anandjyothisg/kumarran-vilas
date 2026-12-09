import { useState, useRef, useEffect } from 'react';
import { SendHorizonal, Loader2, Sparkles, ChevronDown, X, AlertTriangle } from 'lucide-react';
import { checkHealth, sendChatMessage } from '../lib/api';
import { IconStatusDot, IconWhatsApp } from './Icons';
import { whatsappLink } from '../config/site.js';
import './ChatPanel.css';

const MAX_MESSAGE_LENGTH = 1000; // mirrors the server-side limit

const STATUS_TEXT = {
  connected: 'Online',
  testing: 'Connecting…',
  error: 'Offline — you can still try',
};

function friendlyError(err) {
  switch (err?.status) {
    case 'network':
      return 'I could not reach the shop right now. Please check your connection and try again.';
    case 'timeout':
      return 'This is taking longer than usual. Please try again in a moment.';
    case 429:
      return 'That is a lot of questions at once! Please wait a minute and try again.';
    case 400:
      return err.message || 'I could not read that message. Could you rephrase it?';
    default:
      return 'Something went wrong on our side. Please try again, or WhatsApp / call us directly.';
  }
}

let nextId = 0;

const ChatPanel = ({ onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('testing');
  const [viewportHeight, setViewportHeight] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);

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

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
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

  const handleSend = async () => {
    const text = input.trim();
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
      inputRef.current?.focus();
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
      const focusable = panelRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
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
    handleSend();
  };

  return (
    <div className="chat-root fixed inset-0 z-[60] md:inset-auto md:bottom-6 md:right-6 flex flex-col md:items-start">
      {/* Desktop: collapse button above the panel (as before) */}
      <button
        type="button"
        onClick={onClose}
        className="hidden md:flex chat-maroon w-12 h-12 mb-2 rounded-md items-center justify-center text-on-chat ring-1 ring-ink/25 hover:scale-110 transition-transform duration-300 shadow-lg"
        aria-label="Close chat"
      >
        <ChevronDown className="w-6 h-6" />
      </button>

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        onKeyDown={handleKeyDown}
        className="chat-panel relative bg-white flex flex-col overflow-hidden w-full h-[100dvh] md:w-[min(24rem,calc(100vw-3rem))] md:h-[min(calc(100dvh-10.5rem),720px)] md:rounded-lg md:shadow-2xl md:border md:border-yellow-300/30"
        style={viewportHeight ? { height: `${viewportHeight}px` } : undefined}
      >
        {/* Header */}
        <div className="chat-header text-on-chat relative overflow-hidden px-4 py-4 md:py-4 shrink-0" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
          <div className="relative flex justify-center items-center">
            <div className="text-center">
              <h2 id="chat-title" className="font-bold text-lg md:text-lg inline-flex items-center gap-2">
                <img src="/images/om_symbol.webp" alt="" width={405} height={512} className="h-6 w-auto" />
                Rani AI
              </h2>
              <p className="text-xs opacity-90 font-light">Royal Assistant</p>
              <p className="text-[11px] opacity-85 mt-1 inline-flex items-center gap-1.5">
                <IconStatusDot className="w-2 h-2" tone={connectionStatus} />
                {STATUS_TEXT[connectionStatus]}
              </p>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-md flex items-center justify-center text-on-chat bg-ink/10 hover:bg-ink/20 transition-colors"
            aria-label="Close chat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          className="chat-messages flex-1 min-h-0 overflow-y-auto px-3 py-4 md:p-4 text-[15px] md:text-sm"
          aria-live="polite"
          aria-relevant="additions"
        >
          <div className="space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-8">
                <img src="/images/om_symbol.webp" alt="" width={405} height={512} className="mx-auto mb-3 h-16 w-auto" />
                <p className="text-gray-700 font-medium">Welcome to Rani AI</p>
                <p className="text-xs text-gray-500 mt-1">Ask about our Viboothi, sandal, Dasangam and other pooja products.</p>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`rounded-2xl px-4 py-3 max-w-[85%] md:max-w-[80%] font-medium shadow-md whitespace-pre-wrap break-words ${
                    msg.sender === 'user' ? 'chat-bubble-user text-on-chat' : msg.isError ? 'chat-bubble-error text-white' : 'chat-bubble-ai'
                  }`}
                >
                  {msg.sender === 'ai' && (
                    <div className="flex items-center gap-2 mb-1" aria-hidden="true">
                      {msg.isError ? <AlertTriangle className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      <span className="text-xs font-bold opacity-80">{msg.isError ? 'NOTICE' : 'RANI'}</span>
                    </div>
                  )}
                  <span className="sr-only">{msg.sender === 'user' ? 'You said: ' : 'Rani: '}</span>
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="chat-typing px-4 py-3 rounded-2xl flex items-center font-medium shadow-md">
                  <Loader2 className="animate-spin w-4 h-4 mr-3" aria-hidden="true" />
                  <span className="text-xs font-bold">Rani is crafting a response…</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {connectionStatus === 'error' && (
          <p className="shrink-0 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-yellow-200 bg-paper px-4 py-2.5 text-center text-[13px] text-ink" role="status">
            The assistant seems to be offline.
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-whatsapp underline underline-offset-4">
              <IconWhatsApp className="h-4 w-4" /> Message us on WhatsApp
            </a>
          </p>
        )}

        {/* Input — never disabled by connection state; the send itself reports problems */}
        <form
          onSubmit={onSubmit}
          className="chat-input-bar shrink-0 flex items-center gap-3 px-4 pt-3 md:p-4 border-t border-yellow-200"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <label htmlFor="chat-input" className="sr-only">Message Rani</label>
          <input
            id="chat-input"
            ref={inputRef}
            type="text"
            className="chat-input flex-1 min-w-0 rounded-lg px-4 py-3 text-base md:text-sm font-medium placeholder-gray-500"
            placeholder="Ask Rani anything..."
            value={input}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button
            type="submit"
            className="chat-maroon text-on-chat ring-1 ring-ink/25 rounded-lg w-12 h-12 flex items-center justify-center shrink-0 shadow-lg hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            <SendHorizonal className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
