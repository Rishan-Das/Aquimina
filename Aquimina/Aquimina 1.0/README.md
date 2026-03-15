# Aquimina AI Chatbot

This repository contains a simple AI chatbot powered by OpenAI's API.

## 🚀 Features

- **Multi-turn chat** (conversation memory)
- **Web UI** (works in modern browsers)
- **Node.js backend** (safe API key usage)

## ✅ Quick start (recommended)

1. Install [Node.js 18+](https://nodejs.org/en/download/).
2. Copy `.env.example` to `.env` and set your OpenAI API key (and optionally the model):

   ```env
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-4o-mini
   SESSION_SECRET=some-secret
   # Optional hardening for production (set in your environment)
   # NODE_ENV=production
   # CORS_ORIGIN=https://your-domain.com
   # TRUST_PROXY=true
   ```

> 🔐 In production, run with `NODE_ENV=production` and set `CORS_ORIGIN` to your frontend URL.


3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the server:

   ```bash
   npm run dev
   ```

5. Open your browser:

   - http://localhost:3000

## ⚙️ How it works

- The browser sends chat messages to `/api/chat`.
- The server keeps a short conversation history per session.
- The server forwards the history and user prompt to OpenAI, then returns the response.

## 🔐 Security notes

- **Never** commit `.env` or your API key.
- The API key lives only in the server environment.
- Run in production mode with `NODE_ENV=production` and set `CORS_ORIGIN` to your frontend domain.
- Use a strong `SESSION_SECRET` and keep it secret.
- The server applies rate limiting and hardened headers (via `helmet`) to increase resilience.

## 🧠 Making it more powerful

You can extend the system by adding:

- Retrieval-augmented generation (RAG) with a vector store (Milvus, Pinecone, etc.)
- Tool execution (code runner, web search, database access)
- Multiple AI models / model selection
- Streaming responses to the browser
