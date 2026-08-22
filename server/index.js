import express from "express";
import cors from "cors";
import { Groq } from "groq-sdk";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import { knowledgeBase } from "./knowledge.js";
import { retrieveRelevant } from "./retrieval.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enhanced logging middleware
app.use((req, res, next) => {
  console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

console.log("🌐 Allowed CORS origins:", allowedOrigins);

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser requests (no Origin header, e.g. curl/health checks)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  methods: ["GET", "POST"],
}));

app.use(express.json({ limit: '10mb' })); // Add size limit

// Rate limit the chat endpoint only — it's unauthenticated and costs money per call
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "⚠️ Too many messages. Please wait a moment and try again." },
});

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
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    console.error("❌ GROQ_API_KEY not found in environment variables");
    process.exit(1);
  }

  groq = new Groq({
    apiKey: apiKey,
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
- We do not quote prices in chat or on the website; if asked about price, direct the customer to WhatsApp or call with the product and quantity they want, so the shop can confirm current pricing.
- Stay focused on the shop, its products, and its services — do not give unrelated spiritual, medical, or legal advice.

Your tone should reflect humility, trust, and confidence — like a knowledgeable assistant at a temple-town heritage shop.
`;

const CORE_KNOWLEDGE_IDS = ['company_history', 'contact_info', 'ordering_delivery'];

function buildSystemPrompt(userMessage) {
  const core = knowledgeBase.filter((doc) => CORE_KNOWLEDGE_IDS.includes(doc.id));
  const retrieved = retrieveRelevant(knowledgeBase, userMessage, 5)
    .filter((doc) => !CORE_KNOWLEDGE_IDS.includes(doc.id));

  const context = [...core, ...retrieved]
    .map((doc) => `### ${doc.title}\n${doc.content}`)
    .join('\n\n');

  return `${RANI_PERSONA}\n\nCONTEXT:\n${context}`;
}

app.get("/", (req, res) => {
  console.log("✅ Health check endpoint accessed");
  res.json({ 
    status: "✅ Rani AI Assistant is up and running at Palani Kumaran Vilas!",
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Enhanced chat endpoint with detailed error handling
app.post("/chat", chatLimiter, async (req, res) => {
  const { message } = req.body;

  // Input validation
  if (!message) {
    console.error("❌ Validation Error: No message provided");
    return res.status(400).json({ 
      error: "❌ 'message' is required",
      received: req.body
    });
  }

  if (typeof message !== "string") {
    console.error("❌ Validation Error: Message is not a string", typeof message);
    return res.status(400).json({ 
      error: "❌ 'message' must be a string",
      receivedType: typeof message,
      received: message
    });
  }

  if (message.trim().length === 0) {
    console.error("❌ Validation Error: Empty message");
    return res.status(400).json({ 
      error: "❌ Message cannot be empty"
    });
  }

  try {
    // Check if Groq is initialized
    if (!groq) {
      throw new Error("Groq SDK not initialized");
    }

    const trimmedMessage = message.trim();
    const messages = [
      { role: "system", content: buildSystemPrompt(trimmedMessage) },
      { role: "user", content: trimmedMessage }
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: SELECTED_MODEL,
      temperature: 0.3,
      max_tokens: 250,
      top_p: 1,
      stream: false,
      reasoning_effort: REASONING_EFFORT,
    });

    const aiReply = chatCompletion.choices?.[0]?.message?.content;

    if (!aiReply) {
      console.error("❌ No content in AI response");
      throw new Error("No content received from AI");
    }

    console.log("✅ Chat request processed successfully");

    res.json({
      reply: aiReply,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("❌ DETAILED ERROR INFORMATION:");
    console.error("Error Type:", error.constructor.name);
    console.error("Error Message:", error.message);
    console.error("Error Stack:", error.stack);
    
    // Check for specific Groq API errors
    if (error.status) {
      console.error("HTTP Status:", error.status);
    }
    
    if (error.response) {
      console.error("Response Data:", error.response.data);
    }

    // Handle different types of errors
    let errorMessage = "⚠️ Rani encountered an error. Please try again.";
    let statusCode = 500;

    if (error.message.includes('API key')) {
      errorMessage = "⚠️ API configuration error. Please contact support.";
      console.error("🔑 API Key issue detected");
    } else if (error.message.includes('rate limit')) {
      errorMessage = "⚠️ Too many requests. Please wait a moment and try again.";
      statusCode = 429;
    } else if (error.message.includes('timeout')) {
      errorMessage = "⚠️ Request timed out. Please try again.";
      statusCode = 408;
    } else if (error.status === 400) {
      errorMessage = "⚠️ Invalid request format.";
      statusCode = 400;
    }

    res.status(statusCode).json({ 
      error: errorMessage,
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
  console.log("❌ 404 - Route not found:", req.path);
  res.status(404).json({ 
    error: "Route not found",
    path: req.path,
    availableRoutes: ["/", "/chat"]
  });
});

// Global error handler
app.use((error, req, res, next) => {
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
}).on('error', (error) => {
  console.error("❌ Server failed to start:");
  console.error("Error:", error.message);
  
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try a different port.`);
  }
  
  process.exit(1);
});