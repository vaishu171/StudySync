const axios = require("axios");

function buildConversationPrompt({ message, history }) {
  const safeHistory = Array.isArray(history) ? history : [];
  const trimmed = safeHistory
    .filter((m) => m && typeof m === "object")
    .map((m) => ({
      role: String(m.role || "").toLowerCase(),
      content: String(m.content || ""),
    }))
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.content.trim());

  // Keep context short to avoid token bloat.
  const lastTurns = trimmed.slice(-12);

  const lines = [
    "You are StudySync AI Chat Assistant.",
    "Be helpful, concise, and accurate.",
    "",
    "Conversation so far:",
    ...lastTurns.map((t) => `${t.role === "user" ? "User" : "Assistant"}: ${t.content}`),
    "",
    `User: ${String(message || "").trim()}`,
    "Assistant:",
  ];

  return lines.join("\n").trim();
}

async function generateWithOllama({ prompt }) {
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
  const model = process.env.OLLAMA_MODEL || "llama3.1";

  const { data } = await axios.post(
    `${baseUrl}/api/generate`,
    {
      model,
      prompt,
      stream: false,
      options: { temperature: 0.4 },
    },
    { headers: { "Content-Type": "application/json" } }
  );

  return data?.response || "";
}

async function generateWithGemini({ prompt }) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    const err = new Error("Missing Gemini API key");
    err.statusCode = 500;
    throw err;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
  const body = { contents: [{ parts: [{ text: prompt }] }] };

  const response = await axios.post(url, body, {
    headers: { "Content-Type": "application/json" },
  });

  return (
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    response.data?.candidates?.[0]?.output ||
    ""
  );
}

async function generateText({ prompt }) {
  const provider = (process.env.AI_PROVIDER || "ollama").toLowerCase();

  if (provider === "gemini") return await generateWithGemini({ prompt });
  if (provider === "ollama") return await generateWithOllama({ prompt });

  const err = new Error(
    `Unsupported AI_PROVIDER '${process.env.AI_PROVIDER}'. Use 'ollama' or 'gemini'.`
  );
  err.statusCode = 500;
  throw err;
}

async function generateChatReply({ message, history }) {
  const userMessage = String(message || "").trim();
  if (!userMessage) {
    const err = new Error("Message is required");
    err.statusCode = 400;
    throw err;
  }

  const prompt = buildConversationPrompt({
    message: userMessage.slice(0, 4000),
    history,
  });

  const text = await generateText({ prompt });
  return String(text || "").trim();
}

module.exports = {
  generateText,
  generateChatReply,
};
