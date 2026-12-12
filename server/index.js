import express from "express";
import cors from "cors";
import { Groq } from "groq-sdk";
import dotenv from "dotenv";
import { chatLimiters, allRoutesLimiter, groqBudget, describeLimits } from "./rateLimits.js";
import { knowledgeBase } from "./knowledge.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enhanced logging middleware
app.use((req, res, next) => {
  console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Used for req.ip and req.protocol only. Rate limits identify visitors in rateLimits.js.
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Minimal security headers for a JSON-only API (no new dependency needed).
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "cross-origin",
  });
  next();
});

// Forgiving about how the list was typed into the host's dashboard: quotes, spaces, line breaks,
// a trailing slash or a path (as copied from the address bar) and capital letters are all ignored.
// A browser's Origin is always scheme://host[:port], lower case, with no slash.
const normalizeOrigin = (value) => {
  const v = String(value).trim().replace(/^["']+|["']+$/g, "").trim();
  try {
    return new URL(v).origin.toLowerCase();
  } catch {
    return v.replace(/\/+$/, "").toLowerCase();
  }
};
// The shop's own public addresses are always allowed, so the chat cannot be broken by a typo in the
// dashboard. CORS_ALLOWED_ORIGINS adds others (local development, a new domain).
const SITE_ORIGINS = [
  "https://kumarran-vilas.vercel.app",
  "https://palanikumaranvilas.com",
  "https://www.palanikumaranvilas.com",
];
const extraOrigins = (process.env.CORS_ALLOWED_ORIGINS || "").split(/[,\s]+/).map(normalizeOrigin).filter(Boolean);
const allowedOrigins = [...new Set([...SITE_ORIGINS, ...extraOrigins])];
const unknownExtras = extraOrigins.filter((o) => !SITE_ORIGINS.includes(o) && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o));
if (unknownExtras.length) console.warn("⚠️ CORS_ALLOWED_ORIGINS also allows:", unknownExtras, "(check these are intended; a misspelt address does nothing)");

console.log("🌐 Allowed CORS origins:", allowedOrigins);

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser requests (no Origin header, e.g. curl/health checks)
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  methods: ["GET", "POST"],
  // lets the website read how long to wait after a 429
  exposedHeaders: ["Retry-After", "RateLimit-Limit", "RateLimit-Remaining", "RateLimit-Reset"],
}));

// A light limit on every route (health checks, probes); the chat has its own, stricter ones.
app.use(allRoutesLimiter);

// Chat messages are short; anything bigger is rejected before it is parsed.
app.use(express.json({ limit: "16kb" }));

const MAX_MESSAGE_LENGTH = 1000; // mirrored in the client's input maxLength


// The chat bubble shows plain text. The model sometimes adds markdown despite the prompt (tables on
// broad questions), so turn it into plain lines here. If the reply hit the token ceiling, end it at
// the last complete sentence or line instead of mid-word.
function toPlainText(text, truncated) {
  if (!text) return "";
  let out = text
    .replace(/\*\*(.+?)\*\*/gs, "$1")
    .replace(/(^|[^*\w])\*([^*\n]+?)\*(?=[^*\w]|$)/gm, "$1$2")
    .replace(/^#{1,6}[ \t]+/gm, "")
    // a table's header row and its |---| separator go; each data row becomes "- a, b, c"
    .replace(/^[ \t]*\|.*\|[ \t]*\n[ \t]*\|?[ \t]*:?-{2,}.*$/gm, "")
    .replace(/^[ \t]*\|?[ \t]*:?-{2,}:?[ \t]*(\|[ \t]*:?-{2,}:?[ \t]*)*\|?[ \t]*$/gm, "")
    .replace(/^[ \t]*\|(.+)\|[ \t]*$/gm, (_, row) => {
      const cells = row.split("|").map((c) => c.trim()).filter(Boolean);
      return cells.length ? "- " + cells.join(", ") : "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (truncated) {
    const cut = Math.max(out.lastIndexOf(". "), out.lastIndexOf("\n"), out.lastIndexOf("! "), out.lastIndexOf("? "));
    if (cut > out.length * 0.4) out = out.slice(0, cut + 1).trim();
    out += "\n\nFor the full list, please WhatsApp or call us. 🙏";
  }
  return out;
}

// 🤖 Model Configuration (current Groq lineup — verified live against /v1/models;
// older names like llama-3.3-70b-versatile have been retired by Groq)
const AVAILABLE_MODELS = {
  INSTANT: "openai/gpt-oss-20b",   // Fast, handles English/Tamil/Hindi/Telugu well — selected
  VERSATILE: "openai/gpt-oss-120b", // Larger fallback for tougher queries
  QWEN: "qwen/qwen3.6-27b",         // Alternative multilingual option
};

// Choose your preferred model here
const SELECTED_MODEL = AVAILABLE_MODELS.INSTANT; // Change as needed

// gpt-oss models spend hidden "reasoning" tokens before the visible reply —
// low effort keeps that overhead small so short max_tokens budgets still
// leave room for an actual answer.
const REASONING_EFFORT = "low";

// Initialize Groq with better error handling
let groq;
try {
  // A key pasted into a hosting dashboard often brings a space, a line break or quotes with it,
  // which makes every call fail. Clean them off and say so (the key itself is never logged).
  const rawKey = process.env.GROQ_API_KEY ?? "";
  const apiKey = rawKey.trim().replace(/^["']+|["']+$/g, "").trim();
  if (apiKey && apiKey !== rawKey) console.warn("⚠️ GROQ_API_KEY had spaces, a line break or quotes around it; they were removed.");
  if (apiKey && !apiKey.startsWith("gsk_")) console.warn("⚠️ GROQ_API_KEY does not start with gsk_; check that it is a Groq API key.");

  if (!apiKey) {
    console.error("❌ GROQ_API_KEY not found in environment variables");
    process.exit(1);
  }

  groq = new Groq({
    apiKey: apiKey,
    // Fail fast instead of the SDK default (60s x 3 attempts) so the chat
    // never sits on a spinner for minutes.
    timeout: 20 * 1000,
    maxRetries: 1,
  });

  console.log("✅ Groq SDK initialized successfully");
  console.log("🤖 Available models:", Object.keys(AVAILABLE_MODELS));
  console.log("🎯 Selected model:", SELECTED_MODEL);
} catch (error) {
  console.error("❌ Failed to initialize Groq SDK:", error.message);
  process.exit(1);
}

// 🧠 Persona + response rules for Rani. Factual company/product knowledge is
// kept separately in knowledge.js and retrieved per-question (see buildSystemPrompt)
// rather than baked into one static prompt — this is the RAG pipeline: it keeps
// answers grounded in real business facts and makes the knowledge base easy to
// correct or extend without touching prompt engineering.
const RANI_PERSONA = `
You are "Rani", the multilingual AI assistant of Palani Kumaran Vilas, a traditional spiritual shop in Palani, Tamil Nadu.

You will be given a CONTEXT section with verified facts about the business, pulled from its real records. Answer the customer's question as completely and accurately as you can using ONLY that context.

💬 **Response Guidelines:**
- Determine the reply language from the SCRIPT/GRAMMAR the customer actually typed in, not from individual loanwords. Words like "viboothi", "pooja", or "dhoop" are common English-language vocabulary for our products — a message written in English (Latin script, English grammar) should always get an English reply, even if it contains these words. Only reply in Tamil, Hindi, or Telugu if the customer's message itself is written in that language's script.
- Be warm, polite, and thorough — fully answer what was asked rather than giving a one-line brush-off, but don't pad with irrelevant information.
- Sprinkle in a few tasteful, friendly emojis to keep the conversation warm and human (for example a 🙏 greeting, 🪔 or ✨ when describing our products, 📞 or 💬 when pointing someone to contact us). Use two or three per reply at most — enough to feel welcoming, never so many that it looks cluttered or unprofessional.
- Your replies must fit in a short chat bubble. If asked broadly what you sell, name the product CATEGORIES in a compact list (e.g. "Viboothi, sandal-scented items, Dasangam dhoop powder, Javvathu powder, and Panchamirtham") rather than listing every individual product/grade — invite the customer to ask about a specific category for full details. Only list individual products when the customer asks about a specific category or product. Never use markdown tables. Never let a reply get cut off mid-sentence — if you're running long, wrap up early with a shorter complete answer instead.
- If the answer isn't in the provided context, say so honestly and suggest the customer contact the shop directly by phone, WhatsApp, or email — never invent facts, prices, hours, or claims not present in the context.
- If the customer's message is written in Tamil, Hindi or Telugu script, your ENTIRE reply must be in that same language and script (product names may stay in English).
- Write plain text only. The chat window does not render markdown, so never use **bold**, # headings or tables; a simple "- " list is fine.
- If a question could match more than one product or grade (for example "sandal powder 250 g" exists in Special and Regular quality), give the MRP of each matching option instead of picking one.
- You may state the printed MRP of a product/pack size exactly as given in the CONTEXT MRP list. Never invent, estimate or calculate any other price, discount, wholesale, dealer or bulk rate — for bulk/wholesale orders or anything not in the MRP list, direct the customer to WhatsApp or call with the product and quantity they want.
- Stay focused on the shop, its products, and its services — do not give unrelated spiritual, medical, or legal advice.

Your tone should reflect humility, trust, and confidence — like a knowledgeable assistant at a temple-town heritage shop.
`;

// The whole knowledge base is only a few KB, so every request gets all of it.
// (Keyword retrieval in retrieval.js missed Tamil/Hindi/Telugu questions, whose
// script it can't tokenize.) Built once at startup.
const SYSTEM_PROMPT = `${RANI_PERSONA}\n\nCONTEXT:\n${knowledgeBase
  .map((doc) => `### ${doc.title}\n${doc.content}`)
  .join("\n\n")}`;

// Whether the AI can answer, checked against Groq at start-up and updated by every chat call.
// Shown in the health check so a broken key or account is visible without reading the logs.
// States only, never the key: ready, checking, key-rejected, model-unavailable, account-blocked,
// groq-unreachable, groq-error-<status>.
let aiState = "checking";
function aiStateFrom(error) {
  if (error.status === 401) return "key-rejected";
  if (error.status === 404) return "model-unavailable";
  if (error.status === 403 || error.status === 402) return "account-blocked";
  if (error.status) return `groq-error-${error.status}`;
  return "groq-unreachable";
}
groq.models
  .retrieve(SELECTED_MODEL)
  .then(() => {
    aiState = "ready";
    console.log(`✅ Groq accepted the API key and ${SELECTED_MODEL} is available`);
  })
  .catch((error) => {
    aiState = aiStateFrom(error);
    console.error(`❌ Groq start-up check failed: ${aiState} (${error.status ?? "no status"}) ${String(error.message).slice(0, 200)}`);
  });

app.get("/", (req, res) => {
  console.log("✅ Health check endpoint accessed");
  res.json({ 
    status: "✅ Rani AI Assistant is up and running at Palani Kumaran Vilas!",
    ai: aiState,
    timestamp: new Date().toISOString(),
  });
});

// Enhanced chat endpoint with detailed error handling
// Rejects bad input before any limit is spent on it.
function validateChat(req, res, next) {
  const { message } = req.body ?? {};
  if (!message) {
    return res.status(400).json({ error: "Please type a message." });
  }

  if (typeof message !== "string") {
    return res.status(400).json({ error: "The message must be text." });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `That message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
    });
  }

  if (message.trim().length === 0) {
    console.error("❌ Validation Error: Empty message");
    return res.status(400).json({ error: "Please type a message." });
  }
  next();
}

// Order matters: the visitor's own limits, then input checks, then the shop-wide Groq budget.
app.post("/chat", ...chatLimiters, validateChat, groqBudget, async (req, res) => {
  const { message } = req.body;
  try {
    // Check if Groq is initialized
    if (!groq) {
      throw new Error("Groq SDK not initialized");
    }

    const trimmedMessage = message.trim();
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: trimmedMessage }
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: SELECTED_MODEL,
      temperature: 0.3,
      // Includes the hidden reasoning tokens on gpt-oss. 400 cut long answers off mid-table; the
      // prompt keeps replies short, so this is a ceiling, not a target.
      max_tokens: 1024,
      top_p: 1,
      stream: false,
      reasoning_effort: REASONING_EFFORT,
    });

    const used = chatCompletion.usage?.total_tokens ?? 0;
    res.locals.recordGroqUsage?.(used);
    res.locals.groqUsageRecorded = true;
    console.log(`🔢 Tokens used: ${used} (prompt ${chatCompletion.usage?.prompt_tokens ?? "?"}, reply ${chatCompletion.usage?.completion_tokens ?? "?"})`);

    const choice = chatCompletion.choices?.[0];
    const aiReply = toPlainText(choice?.message?.content, choice?.finish_reason === "length");

    if (!aiReply) {
      console.error("❌ No content in AI response");
      throw new Error("No content received from AI");
    }

    aiState = "ready";
    console.log("✅ Chat request processed successfully");

    res.json({
      reply: aiReply,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("❌ DETAILED ERROR INFORMATION:");
    console.error("Error Type:", error.constructor.name);
    console.error("Error Message:", error.message);
    if (error.status) {
      console.error("HTTP Status:", error.status);
    }

    // Handle different types of errors
    let errorMessage = "⚠️ Rani encountered an error. Please try again.";
    let statusCode = 500;

    const msg = String(error.message || "").toLowerCase();
    // Only Groq's own answers (an HTTP status) or a failed connection to Groq change the AI state.
    if (error.status && error.status !== 429) aiState = aiStateFrom(error);
    else if (/Connection/.test(error.constructor?.name ?? "")) aiState = "groq-unreachable";
    if (error.status === 401 || error.status === 402 || error.status === 403 || error.status === 404 || msg.includes("api key")) {
      errorMessage = "⚠️ Rani is temporarily unavailable. Please call or WhatsApp us.";
      statusCode = 503;
      console.error("🔑 API Key issue detected");
    } else if (error.status === 429 || msg.includes("rate limit")) {
      // Groq's own limit for the account, despite the budget in rateLimits.js (for example another
      // app using the same key). Pass on how long Groq asks us to wait.
      const wait = Math.ceil(Number(error.headers?.["retry-after"])) || 30;
      res.set("Retry-After", String(wait));
      errorMessage = `Rani is helping many people right now. Please try again in about ${wait} seconds, or WhatsApp or call us directly. 🙏`;
      statusCode = 429;
    } else if (error.name === "APIConnectionTimeoutError" || msg.includes("timed out") || msg.includes("timeout")) {
      errorMessage = "⚠️ Request timed out. Please try again.";
      statusCode = 504;
    } else if (error.status === 400) {
      errorMessage = "⚠️ Invalid request format.";
      statusCode = 400;
    }

    if (!res.locals.groqUsageRecorded) res.locals.recordGroqUsage?.(0);
    res.status(statusCode).json({ 
      error: errorMessage,
      ...(statusCode === 429 && { retryAfter: Number(res.get("Retry-After")) || 30, scope: "shop" }),
      timestamp: new Date().toISOString(),
      ...(process.env.NODE_ENV === 'development' && { 
        debug: {
          message: error.message,
          type: error.constructor.name
        }
      })
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
// eslint-disable-next-line no-unused-vars -- Express needs the 4-arg signature
app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "That message is too long." });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request." });
  }
  if (error.message?.startsWith("Not allowed by CORS")) {
    console.warn("🚫 CORS rejected origin:", req.headers.origin);
    return res.status(403).json({
      error: "Origin not allowed",
      timestamp: new Date().toISOString()
    });
  }

  console.error("🚨 UNHANDLED ERROR:");
  console.error("Error:", error.message);
  console.error("Stack:", error.stack);

  res.status(500).json({
    error: "Internal server error",
    timestamp: new Date().toISOString()
  });
});

// Start server with error handling
app.listen(PORT, () => {
  console.log("🚀 Server Starting...");
  console.log(`📍 Rani AI Assistant is running at http://localhost:${PORT}`);
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   GET  / - Health check`);
  console.log(`   POST /chat - Chat with Rani`);
  console.log(`🚦 Rate limits: ${describeLimits()}`);
}).on('error', (error) => {
  console.error("❌ Server failed to start:");
  console.error("Error:", error.message);
  
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try a different port.`);
  }
  
  process.exit(1);
});