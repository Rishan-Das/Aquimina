import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import session from "express-session";
import { OpenAI } from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3000;
const isProduction = process.env.NODE_ENV === "production";

// Security middleware
app.use(helmet());
app.set("trust proxy", process.env.TRUST_PROXY === "true");

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
  })
);

app.use(express.json({ limit: "100kb" }));

app.use(
  rateLimit({
    windowMs: 60_000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too many requests; please try again later.",
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: isProduction,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 2, // 2 hours
    },
  })
);

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const MAX_HISTORY = 20;

function ensureHistory(req) {
  if (!req.session.history) {
    req.session.history = [
      {
        role: "system",
        content:
          "You are Aquimina, an intelligent, helpful AI assistant. Respond concisely and help the user solve problems.",
      },
    ];
  }
  return req.session.history;
}

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Missing `message` in request body." });
  }

  if (message.length > 3000) {
    return res.status(400).json({ error: "Message too long; please send a shorter message." });
  }

  const history = ensureHistory(req);
  history.push({ role: "user", content: message });

  // Keep the history bounded to avoid unbounded growth
  if (history.length > MAX_HISTORY) {
    history.splice(1, history.length - MAX_HISTORY);
  }

  try {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const response = await client.chat.completions.create({
      model,
      messages: history,
      temperature: 0.7,
      max_tokens: 512,
    });

    const assistantMessage = response.choices?.[0]?.message?.content?.trim() || "";

    history.push({ role: "assistant", content: assistantMessage });

    res.json({ reply: assistantMessage });
  } catch (error) {
    console.error("OpenAI request failed:", error);
    res.status(500).json({ error: "OpenAI request failed." });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(express.static("public"));

app.listen(port, () => {
  console.log(`🚀 Server listening on http://localhost:${port}`);
});
