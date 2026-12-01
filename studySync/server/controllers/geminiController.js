// controllers/geminiController.js
const connection = require("../config/db"); 
const { generateText } = require("../services/aiTextService");

function extractJsonFromModelText(raw) {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .replace(/^[^{]*({[\s\S]*})[^}]*$/m, "$1")
    .trim();
}

const generateTasksAndQuiz = async (req, res) => {
  try {
    const { text, userId, uploadId } = req.body;

    if (!text || !userId || !uploadId)
      return res.status(400).json({ error: "Missing text, userId or uploadId" });

    const limitedText = String(text).slice(0, 12000);
    const prompt = `
You are an AI study assistant.

Given the (possibly truncated) document text below:
1. Generate a list of study tasks (short actionable items).
2. Generate multiple-choice quiz questions (5 questions per page), each with 4 options and the correct answer.
Return JSON strictly in this format:
{
  "tasks": ["", "", ""],
  "quiz": [
    {"question_text":"", "options":["","","",""], "answer":""}
  ]
}
// Document text (may be truncated):
${limitedText}
`;

    let rawText = await generateText({ prompt });

    // Clean JSON
    rawText = extractJsonFromModelText(rawText);

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (err) {
      console.error("❌ JSON Parse Failed. Raw:", rawText);
      return res.status(500).json({
        error: "AI returned invalid JSON format",
        raw: rawText,
      });
    }

    const { tasks = [], quiz = [] } = data;

    // ---------------------------------------------------
    // ✅ STEP 1: Create task category for this upload
    // ---------------------------------------------------
    const categoryName = `Study Tasks for Upload ${uploadId}`;
    let categoryId = null;

    await new Promise((resolve, reject) => {
      const sql = `INSERT INTO task_categories (user_id, upload_id, category_name)
                   VALUES (?, ?, ?)`;
      connection.query(sql, [userId, uploadId, categoryName], (err, result) => {
        if (err) return reject(err);
        categoryId = result.insertId;
        resolve();
      });
    });

    // ---------------------------------------------------
    // ✅ STEP 2: Insert subtasks (Gemini tasks) into DB
    // ---------------------------------------------------
    await new Promise((resolve, reject) => {
      if (!tasks.length) return resolve();
      const placeholders = tasks.map(() => "(?, ?, ?, ?)").join(",");
      const values = [];
      tasks.forEach(task => values.push(userId, categoryId, uploadId, task));

      // Include upload_id for backward compatibility
      const sql = `
        INSERT INTO tasks (user_id, category_id, upload_id, task_text)
        VALUES ${placeholders}
      `;
      connection.query(sql, values, (err) => (err ? reject(err) : resolve()));
    });

    // ---------------------------------------------------
    // ✅ STEP 3: Insert quiz questions (no change)
    // ---------------------------------------------------
    await new Promise((resolve, reject) => {
      if (!quiz.length) return resolve();
      const placeholders = quiz.map(() => "(?, ?, ?, ?, ?)").join(",");
      const values = [];
      quiz.forEach(q =>
        values.push(userId, uploadId, q.question_text, JSON.stringify(q.options), q.answer)
      );

      const sql = `
        INSERT INTO quizzes (user_id, upload_id, question_text, options, answer)
        VALUES ${placeholders}
      `;
      connection.query(sql, values, (err) => (err ? reject(err) : resolve()));
    });

    // ---------------------------------------------------
    // ✅ STEP 4: Done
    // ---------------------------------------------------
    res.json({
      message: "✅ Category, Subtasks & Quiz generated and stored",
      categoryId,
      taskCount: tasks.length,
      quizCount: quiz.length,
    });

  } catch (err) {
    const status = err.statusCode || err.response?.status || 500;
    const details = err.response?.data || err.message;

    console.error("AI Error:", { status, message: err.message, details });

    return res.status(status).json({
      error: "AI request failed",
      status,
      details,
    });
  }
};

module.exports = { generateTasksAndQuiz };
