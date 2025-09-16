import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();

// ✅ Middleware
app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://kumarran-vilas.vercel.app",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  })
);

// ✅ Root route
app.get("/", (req, res) => {
  res.send("🚀 Rani AI Assistant backend is running!");
});

// ✅ Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ Chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const completion = await groq.chat.completions.create({
      model: "mistral-saba-24b",
      messages: [
        {
          role: "system",
          content:
            "You are Rani, a polite Tamil-speaking AI assistant for Palani Kumaran Vilas shop. Keep answers short, friendly, and shop-relevant.",
        },
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices[0]?.message?.content || "⚠️ No response";
    res.json({ reply });
  } catch (error) {
    console.error("❌ Chat error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Rani AI Assistant is running at http://localhost:${PORT}`);
});
