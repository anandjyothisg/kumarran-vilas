const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
const CHAT_TIMEOUT_MS = 30000;
const HEALTH_TIMEOUT_MS = 60000; // a sleeping free-tier server can take ~a minute to wake

export class ApiError extends Error {
  /**
   * @param {string} message the server's own wording when it sent one
   * @param {number | 'network' | 'timeout'} status
   * @param {number} [retryAfter] seconds to wait, on a 429
   */
  constructor(message, status, retryAfter) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function request(path, { timeout, ...init }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('Request timed out', 'timeout');
    throw new ApiError('Network error', 'network');
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // non-JSON body (e.g. a proxy error page)
  }

  if (!res.ok) {
    const retryAfter = Number(data?.retryAfter ?? res.headers.get('Retry-After')) || undefined;
    throw new ApiError(data?.error || `HTTP ${res.status}`, res.status, retryAfter);
  }
  return data;
}

// A simple GET with no custom headers, so the browser skips the CORS preflight.
export function checkHealth() {
  return request('/', { method: 'GET', timeout: HEALTH_TIMEOUT_MS });
}

export async function sendChatMessage(message) {
  const data = await request('/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
    timeout: CHAT_TIMEOUT_MS,
  });
  if (!data?.reply) throw new ApiError('Empty reply', 502);
  return data;
}
