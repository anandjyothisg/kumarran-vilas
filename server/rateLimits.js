// Rate limits for the Rani chat API. Two layers:
//
// 1. Per visitor (by IP): a short burst limit, an hourly and a daily limit on /chat, plus a light
//    limit on every route. Requests rejected before they reach Groq (empty or too long) are not
//    counted.
// 2. For the whole shop: a budget that keeps the server under the Groq organisation's own limits
//    (requests and tokens, per minute and per day), with 10% headroom. Groq's limits are shared by
//    every visitor, so without this one busy visitor, or a few, can use up the day for everyone,
//    and the rest get raw Groq errors. With it, visitors get a friendly "busy, try again in N
//    seconds" from Rani instead.
//
// Every number can be changed in .env without touching code (names below). The Groq defaults are
// the base-plan limits for openai/gpt-oss-20b on https://console.groq.com/docs/rate-limits ; the
// real limits of the account are on the Limits page of the Groq console, so set GROQ_* to match.
//
// Counts are kept in memory: right for one server instance (Render's free and starter plans). They
// reset when the server restarts. If the API is ever scaled to several instances, move them to a
// shared store such as Render Key Value.
import rateLimit from "express-rate-limit";

const num = (name, fallback) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

export const LIMITS = {
  // per visitor
  chatPerMinute: num("CHAT_LIMIT_PER_MINUTE", 6),
  chatPerHour: num("CHAT_LIMIT_PER_HOUR", 25),
  chatPerDay: num("CHAT_LIMIT_PER_DAY", 50),
  allRoutesPerMinute: num("API_LIMIT_PER_MINUTE", 60),
  // the Groq account (shared by all visitors)
  groqRequestsPerMinute: num("GROQ_RPM", 30),
  groqRequestsPerDay: num("GROQ_RPD", 1000),
  groqTokensPerMinute: num("GROQ_TPM", 8000),
  groqTokensPerDay: num("GROQ_TPD", 200000),
};
const HEADROOM = 0.9;

// ---------------------------------------------------------------- who is the visitor?
// On Render every request comes through Cloudflare, which sets CF-Connecting-IP to the visitor's
// address and overwrites any value the visitor sends, so it cannot be faked. Render's own
// X-Forwarded-For can be (it appends rather than replaces), and the number of proxy hops in front
// of the app is not documented, so it is not relied on there. Elsewhere (local development) the
// socket address is used. TRUST_CF_CONNECTING_IP=true|false overrides the automatic choice.
const useCloudflareIp =
  process.env.TRUST_CF_CONNECTING_IP === "true" ||
  (process.env.TRUST_CF_CONNECTING_IP !== "false" && process.env.RENDER === "true");

// One IPv6 home or phone connection owns a whole /64, so it counts as one visitor; otherwise
// changing the last part of the address would get a fresh allowance every time.
function ipv6Prefix64(ip) {
  const [head, tail = ""] = ip.split("%")[0].split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  return full.slice(0, 4).map((p) => p.toLowerCase().replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

export function visitorKey(req) {
  const fromCf = useCloudflareIp ? req.get("cf-connecting-ip")?.trim() : "";
  let ip = fromCf || req.socket?.remoteAddress || req.ip || "unknown";
  if (ip.startsWith("::ffff:")) ip = ip.slice(7); // IPv4 written as IPv6
  return ip.includes(":") ? ipv6Prefix64(ip) : ip;
}

// ---------------------------------------------------------------- per visitor
const secondsUntil = (date) => Math.max(1, Math.ceil(((date?.getTime?.() ?? Date.now() + 60000) - Date.now()) / 1000));

function waitText(seconds) {
  if (seconds < 90) return `about ${seconds} seconds`;
  if (seconds < 5400) return `about ${Math.round(seconds / 60)} minutes`;
  return `about ${Math.round(seconds / 3600)} hours`;
}

function visitorLimiter({ windowMs, limit, what }) {
  return rateLimit({
    windowMs,
    limit,
    keyGenerator: visitorKey,
    standardHeaders: "draft-6", // RateLimit-* and Retry-After
    legacyHeaders: false,
    // validation warnings are about req.ip and X-Forwarded-For, which visitorKey deliberately does not use
    validate: false,
    // Only questions that reached Groq count against the visitor: not a 400 (empty or too long),
    // and not a 429 (this limit, another of the visitor's limits, or the shop being busy).
    requestWasSuccessful: (req, res) => res.statusCode !== 400 && res.statusCode !== 429,
    skipFailedRequests: true,
    handler(req, res) {
      const retryAfter = secondsUntil(req.rateLimit?.resetTime);
      console.warn(`🚦 Visitor limit (${what}) reached`);
      res.status(429).json({
        error: `You have sent a lot of messages ${what}. Please try again in ${waitText(retryAfter)}, or WhatsApp or call us directly. 🙏`,
        retryAfter,
        scope: "visitor",
      });
    },
  });
}

export const chatLimiters = [
  visitorLimiter({ windowMs: 60 * 1000, limit: LIMITS.chatPerMinute, what: "in the last minute" }),
  visitorLimiter({ windowMs: 60 * 60 * 1000, limit: LIMITS.chatPerHour, what: "this hour" }),
  visitorLimiter({ windowMs: 24 * 60 * 60 * 1000, limit: LIMITS.chatPerDay, what: "today" }),
];

export const allRoutesLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: LIMITS.allRoutesPerMinute,
  keyGenerator: visitorKey,
  standardHeaders: "draft-6",
  legacyHeaders: false,
  validate: false,
  handler(req, res) {
    res.status(429).json({ error: "Too many requests. Please slow down.", retryAfter: secondsUntil(req.rateLimit?.resetTime), scope: "visitor" });
  },
});

// ---------------------------------------------------------------- the shop's Groq budget
// Each call to Groq is recorded with its time and tokens. A new call first reserves an estimate
// (the average of recent real calls), so a burst of simultaneous questions cannot overshoot, then
// the reservation is corrected to the real number Groq reports.
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const calls = []; // { t, tokens }, oldest first, at most one day
const recentTokens = [];
const estimate = () => (recentTokens.length ? Math.round(recentTokens.reduce((a, b) => a + b, 0) / recentTokens.length) : 2000);

function usage(windowMs, now) {
  let requests = 0;
  let tokens = 0;
  let oldest = null;
  for (let i = calls.length - 1; i >= 0 && calls[i].t > now - windowMs; i--) {
    requests++;
    tokens += calls[i].tokens;
    oldest = calls[i].t;
  }
  return { requests, tokens, oldest };
}

/** Express middleware: answers 429 when the shop is at its Groq budget, otherwise reserves a slot. */
export function groqBudget(req, res, next) {
  const now = Date.now();
  while (calls.length && calls[0].t <= now - DAY) calls.shift();
  const need = estimate();
  const m = usage(MINUTE, now);
  const d = usage(DAY, now);
  const over =
    (m.requests + 1 > LIMITS.groqRequestsPerMinute * HEADROOM || m.tokens + need > LIMITS.groqTokensPerMinute * HEADROOM) ? { oldest: m.oldest, span: MINUTE, what: "minute" } :
    (d.requests + 1 > LIMITS.groqRequestsPerDay * HEADROOM || d.tokens + need > LIMITS.groqTokensPerDay * HEADROOM) ? { oldest: d.oldest, span: DAY, what: "day" } :
    null;
  if (over) {
    const retryAfter = Math.max(1, Math.ceil(((over.oldest ?? now) + over.span - now) / 1000));
    console.warn(`🚦 Shop-wide Groq budget for the ${over.what} reached (minute: ${m.requests} calls, ${m.tokens} tokens; day: ${d.requests} calls, ${d.tokens} tokens). Retry in ${retryAfter}s`);
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({
      error: over.what === "minute"
        ? `Rani is helping many people right now. Please try again in ${waitText(retryAfter)}, or WhatsApp or call us directly. 🙏`
        : "Rani has answered all the questions she can for today. Please WhatsApp or call us directly, we are happy to help. 🙏",
      retryAfter,
      scope: "shop",
    });
  }
  const call = { t: now, tokens: need };
  calls.push(call);
  // The chat handler calls this with Groq's real token count (0 if the call never reached Groq).
  res.locals.recordGroqUsage = (tokens) => {
    call.tokens = tokens;
    if (tokens > 0) {
      recentTokens.push(tokens);
      if (recentTokens.length > 20) recentTokens.shift();
    }
  };
  next();
}

export function describeLimits() {
  return `per visitor ${LIMITS.chatPerMinute}/min, ${LIMITS.chatPerHour}/hour, ${LIMITS.chatPerDay}/day; ` +
    `shop-wide Groq budget ${LIMITS.groqRequestsPerMinute} req + ${LIMITS.groqTokensPerMinute} tokens per min, ` +
    `${LIMITS.groqRequestsPerDay} req + ${LIMITS.groqTokensPerDay} tokens per day (used to ${HEADROOM * 100}%); ` +
    `visitor identified by ${useCloudflareIp ? "CF-Connecting-IP (Cloudflare)" : "socket address"}`;
}
