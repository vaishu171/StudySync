const { generateChatReply } = require("../services/aiTextService");

const sendChatMessage = async (req, res) => {
  try {
    const { message, history } = req.body || {};

    const reply = await generateChatReply({ message, history });

    return res.json({
      reply,
    });
  } catch (err) {
    const status = err.statusCode || err.response?.status || 500;
    const details = err.response?.data || err.message;

    console.error("Chat AI Error:", { status, message: err.message, details });

    return res.status(status).json({
      error: "Chat request failed",
      status,
      details,
    });
  }
};

module.exports = { sendChatMessage };
